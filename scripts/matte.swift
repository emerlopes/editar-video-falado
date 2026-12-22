// Recorte de pessoa (Vision, no próprio Mac). Uso: matte <pasta de PNGs> <pasta de saída>
import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments
let ctx = CIContext()
let fm = FileManager.default
let req = VNGeneratePersonSegmentationRequest()
req.qualityLevel = .accurate
req.outputPixelFormat = kCVPixelFormatType_OneComponent8
let seq = VNSequenceRequestHandler()
for name in try fm.contentsOfDirectory(atPath: a[1]).sorted() where name.hasSuffix(".png") {
  try autoreleasepool {
    let img = CIImage(contentsOf: URL(fileURLWithPath: a[1] + "/" + name))!
    try seq.perform([req], on: img)
    var m = CIImage(cvPixelBuffer: req.results!.first!.pixelBuffer)
    m = m.transformed(by: CGAffineTransform(scaleX: img.extent.width / m.extent.width, y: img.extent.height / m.extent.height))
    let out = img.applyingFilter("CIBlendWithMask", parameters: [kCIInputBackgroundImageKey: CIImage(color: .clear).cropped(to: img.extent), kCIInputMaskImageKey: m])
    try ctx.writePNGRepresentation(of: out, to: URL(fileURLWithPath: a[2] + "/" + name), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
  }
}
