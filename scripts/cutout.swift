// Foreground cut-out + sharpness with macOS Vision (S22). Build: swiftc -O scripts/cutout.swift -o cutout
// Usage: cutout <in> <out.png> <maxSide>   → writes a resized RGBA cut-out, prints "cover sharp w h" or "none".
import AppKit
import CoreImage
import Vision
let a = CommandLine.arguments
guard let src = CIImage(contentsOf: URL(fileURLWithPath: a[1]), options: [.applyOrientationProperty: true]) else { print("bad"); exit(1) }
let ctx = CIContext()
let k = min(1, CGFloat(Double(a[3])!) / max(src.extent.width, src.extent.height))
let img = src.transformed(by: CGAffineTransform(scaleX: k, y: k))
guard let cg = ctx.createCGImage(img, from: img.extent) else { print("bad"); exit(1) }
// Sharpness: variance of the Laplacian at the served size (grey, 0-255).
let W = cg.width, H = cg.height
var g = [UInt8](repeating: 0, count: W * H)
let gc = CGContext(data: &g, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
gc.draw(cg, in: CGRect(x: 0, y: 0, width: W, height: H))
var sum = 0.0, sq = 0.0, n = 0.0
for y in 1..<(H - 1) { for x in 1..<(W - 1) {
  let i = y * W + x
  let l = Double(4 * Int(g[i]) - Int(g[i - 1]) - Int(g[i + 1]) - Int(g[i - W]) - Int(g[i + W]))
  sum += l; sq += l * l; n += 1 } }
let sharp = sq / n - (sum / n) * (sum / n)
let h = VNImageRequestHandler(cgImage: cg)
let req = VNGenerateForegroundInstanceMaskRequest()
try? h.perform([req])
guard let r = req.results?.first, !r.allInstances.isEmpty,
  let buf = try? r.generateMaskedImage(ofInstances: r.allInstances, from: h, croppedToInstancesExtent: true),
  let mask = try? r.generateScaledMaskForImage(forInstances: r.allInstances, from: h) else { print("none 0 \(Int(sharp)) \(W) \(H)"); exit(0) }
CVPixelBufferLockBaseAddress(mask, .readOnly)
let mw = CVPixelBufferGetWidth(mask), mh = CVPixelBufferGetHeight(mask), rb = CVPixelBufferGetBytesPerRow(mask)
let base = CVPixelBufferGetBaseAddress(mask)!
var c = 0.0
for y in 0..<mh { let row = base.advanced(by: y * rb).assumingMemoryBound(to: Float32.self); for x in 0..<mw { c += Double(row[x]) } }
let out = CIImage(cvPixelBuffer: buf)
try! ctx.writePNGRepresentation(of: out, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("ok \(String(format: "%.3f", c / Double(mw * mh))) \(Int(sharp)) \(W) \(H)")
