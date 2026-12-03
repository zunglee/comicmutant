// gif <out.gif> <delaySeconds> <frame.png...>: looping GIF with ImageIO.
import Foundation
import ImageIO
import UniformTypeIdentifiers
let a = CommandLine.arguments
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, UTType.gif.identifier as CFString, a.count - 3, nil)!
CGImageDestinationSetProperties(d, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFLoopCount: 0]] as CFDictionary)
for f in a[3...] {
  let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: f) as CFURL, nil)!
  CGImageDestinationAddImage(d, CGImageSourceCreateImageAtIndex(s, 0, nil)!, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFUnclampedDelayTime: Double(a[2])!]] as CFDictionary)
}
CGImageDestinationFinalize(d)
