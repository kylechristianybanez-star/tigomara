package com.tigomara.ocr

import android.net.Uri
import android.os.SystemClock
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

class TigomaraOcrModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("TigomaraOcr")

        AsyncFunction("recognizeText") { imageUri: String, promise: Promise ->
            val context = appContext.reactContext
            if (context == null) {
                promise.reject("ERR_NO_CONTEXT", "React context is unavailable.", null)
                return@AsyncFunction
            }

            try {
                val startMs = SystemClock.elapsedRealtime()
                val parsedUri = if (imageUri.startsWith("file://") || imageUri.startsWith("content://")) {
                    Uri.parse(imageUri)
                } else {
                    Uri.fromFile(File(imageUri))
                }

                val image = InputImage.fromFilePath(context, parsedUri)
                val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)

                recognizer.process(image)
                    .addOnSuccessListener { visionText ->
                        val processingMs = (SystemClock.elapsedRealtime() - startMs).toInt()
                        val blocksList = mutableListOf<Map<String, Any?>>()
                        var confSum = 0.0
                        var confCount = 0

                        val sortedBlocks = visionText.textBlocks.sortedWith(
                            compareBy({ it.boundingBox?.top ?: Int.MAX_VALUE }, { it.boundingBox?.left ?: Int.MAX_VALUE })
                        )

                        for (block in sortedBlocks) {
                            val linesList = mutableListOf<Map<String, Any?>>()
                            val sortedLines = block.lines.sortedWith(
                                compareBy({ it.boundingBox?.top ?: Int.MAX_VALUE }, { it.boundingBox?.left ?: Int.MAX_VALUE })
                            )
                            for (line in sortedLines) {
                                val elementsList = mutableListOf<Map<String, Any?>>()
                                var lineConfSum = 0.0
                                var lineConfCount = 0

                                for (el in line.elements) {
                                    val c = el.confidence.toDouble()
                                    if (c > 0.0 && c <= 1.0) {
                                        lineConfSum += c
                                        lineConfCount++
                                        confSum += c
                                        confCount++
                                    }
                                    elementsList.add(
                                        mapOf(
                                            "text" to el.text,
                                            "confidence" to if (c > 0.0) c else 0.75
                                        )
                                    )
                                }

                                val lineConf = if (lineConfCount > 0) lineConfSum / lineConfCount else 0.75
                                val frame = line.boundingBox
                                linesList.add(
                                    mapOf(
                                        "text" to line.text,
                                        "confidence" to lineConf,
                                        "elements" to elementsList,
                                        "frame" to if (frame != null) mapOf(
                                            "left" to frame.left,
                                            "top" to frame.top,
                                            "width" to frame.width(),
                                            "height" to frame.height()
                                        ) else null
                                    )
                                )
                            }

                            blocksList.add(
                                mapOf(
                                    "text" to block.text,
                                    "lines" to linesList
                                )
                            )
                        }

                        val overallConfidence = if (confCount > 0) confSum / confCount else 0.0
                        promise.resolve(
                            mapOf(
                                "fullText" to visionText.text,
                                "overallConfidence" to overallConfidence,
                                "processingMs" to processingMs,
                                "blocks" to blocksList
                            )
                        )
                    }
                    .addOnFailureListener { e ->
                        promise.reject("ERR_OCR_FAILED", e.localizedMessage ?: "ML Kit text recognition failed.", e)
                    }
                    .addOnCompleteListener {
                        recognizer.close()
                    }
            } catch (e: Exception) {
                promise.reject("ERR_OCR_LOAD", e.localizedMessage ?: "Unable to load receipt image.", e)
            }
        }
    }
}
