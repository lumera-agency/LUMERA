// The QR codes of the header's contact panels (layout/site-nav/Contacts, the owner, 30 Nov 2026): Core Image draws each
// code, the code is read back with Core Image's own QR reader, and the modules are written out as one SVG path, as
// src/config/contacts-qr.ts. macOS only, nothing to install:
//
//   swift scripts/contacts-qr.swift "https://t.me/+380680986698" "viber://chat?number=%2B380680986698" "tel:+380680986698" "tel:+380661986698" > src/config/contacts-qr.ts
//
// The arguments are the panels' links exactly as config/contacts.ts builds them (telegramHref, viberHref, telHref):
// run it again when a number or a username changes. A link with no code here simply shows no code.
import CoreGraphics
import CoreImage
import Foundation

/// The code's modules, true for dark, top row first, the generator's light margin trimmed.
func modules(_ text: String) -> [[Bool]] {
  let gen = CIFilter(name: "CIQRCodeGenerator")!
  gen.setValue(text.data(using: .utf8)!, forKey: "inputMessage")
  gen.setValue("M", forKey: "inputCorrectionLevel")
  let img = gen.outputImage!
  let box = img.extent.integral
  let w = Int(box.width), h = Int(box.height)
  var px = [UInt8](repeating: 0, count: w * h * 4)
  CIContext(options: [.useSoftwareRenderer: true]).render(img, toBitmap: &px, rowBytes: w * 4, bounds: box, format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())
  var rows = (0..<h).map { y in (0..<w).map { x in px[(y * w + x) * 4] < 128 } }
  // (trim the light margin all round)
  while let r = rows.first, !r.contains(true) { rows.removeFirst() }
  while let r = rows.last, !r.contains(true) { rows.removeLast() }
  let left = rows.map { $0.firstIndex(of: true) ?? Int.max }.min()!
  let right = rows.map { $0.lastIndex(of: true) ?? -1 }.max()!
  return rows.map { Array($0[left...right]) }
}

/// The modules drawn large with a quiet zone and read back; nil when no code is found.
func read(_ m: [[Bool]], flip: Bool) -> String? {
  let s = 12, q = 4, n = m.count, side = (n + 2 * q) * s
  var px = [UInt8](repeating: 255, count: side * side)
  for y in 0..<n {
    for x in 0..<n where m[flip ? n - 1 - y : y][x] {
      for dy in 0..<s { for dx in 0..<s { px[((y + q) * s + dy) * side + (x + q) * s + dx] = 0 } }
    }
  }
  let provider = CGDataProvider(data: Data(px) as CFData)!
  let cg = CGImage(width: side, height: side, bitsPerComponent: 8, bitsPerPixel: 8, bytesPerRow: side, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGBitmapInfo(rawValue: 0), provider: provider, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
  let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: nil, options: [CIDetectorAccuracy: CIDetectorAccuracyHigh])!
  return (detector.features(in: CIImage(cgImage: cg)).first as? CIQRCodeFeature)?.messageString
}

var out = """
/**
 * The QR codes of the header's contact panels (layout/site-nav/Contacts; the owner, 30 Nov 2026), keyed by the link
 * each opens. Made by scripts/contacts-qr.swift from config/contacts.ts and read back before they were written; a link
 * missing here (a number changed, the script not run again) shows no code. n: the modules a side; d: the dark ones
 * as one path in a 0 0 n n box.
 */
export const CONTACTS_QR: Record<string, { n: number; d: string }> = {

"""
for text in CommandLine.arguments.dropFirst() {
  var m = modules(text)
  // (Core Image's bitmap may come bottom row first: the code that reads back as the link is the right way up)
  if read(m, flip: false) != text {
    guard read(m, flip: true) == text else { FileHandle.standardError.write("cannot read back: \(text)\n".data(using: .utf8)!); exit(1) }
    m.reverse()
  }
  var d = ""
  for (y, row) in m.enumerated() {
    var x = 0
    while x < row.count {
      if !row[x] { x += 1; continue }
      let start = x
      while x < row.count && row[x] { x += 1 }
      d += "M\(start) \(y)h\(x - start)v1h-\(x - start)z"
    }
  }
  out += "  \"\(text)\": { n: \(m.count), d: \"\(d)\" },\n"
  FileHandle.standardError.write("ok \(m.count)×\(m.count) \(text)\n".data(using: .utf8)!)
}
out += "};\n"
print(out, terminator: "")
