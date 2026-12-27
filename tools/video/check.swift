// swift tools/video/check.swift <file.mp4> [sheet.jpg] : decodes the whole file with Apple's own decoder (the one QuickTime uses), counts and measures every frame, and lays 24 of them out on one page.
import AVFoundation
import AppKit
let a = CommandLine.arguments, url = URL(fileURLWithPath: a[1]), asset = AVURLAsset(url: url), sem = DispatchSemaphore(value: 0)
Task {
  let tr = try await asset.loadTracks(withMediaType: .video)[0], (size, fps, fd) = try await tr.load(.naturalSize, .nominalFrameRate, .formatDescriptions), dur = try await asset.load(.duration), play = try await asset.load(.isPlayable)
  let c = CMFormatDescriptionGetMediaSubType(fd[0]), code = String(bytes: [24, 16, 8, 0].map { UInt8((c >> $0) & 255) }, encoding: .ascii)!
  let r = try AVAssetReader(asset: asset), o = AVAssetReaderTrackOutput(track: tr, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange]); r.add(o); r.startReading()
  var n = 0, dark: [Int] = [], same = 0, gaps = 0, last = -1.0, prev: [UInt8] = [], lo = 999.0, hi = 0.0; let ctx = CIContext(), W = 480, H = 270, cols = 4, rows = 6; let sheet = CGContext(data: nil, width: W * cols, height: H * rows, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!; let total = Int((dur.seconds * Double(fps)).rounded()), want = (0..<24).map { $0 * (total - 1) / 23 }
  while let s = o.copyNextSampleBuffer() { guard let p = CMSampleBufferGetImageBuffer(s) else { continue }; let t = CMSampleBufferGetPresentationTimeStamp(s).seconds; if last >= 0 && abs(t - last - 1 / Double(fps)) > 0.001 { gaps += 1 }; last = t
    CVPixelBufferLockBaseAddress(p, .readOnly); let b = CVPixelBufferGetBaseAddressOfPlane(p, 0)!.assumingMemoryBound(to: UInt8.self), st = CVPixelBufferGetBytesPerRowOfPlane(p, 0), w = CVPixelBufferGetWidth(p), h = CVPixelBufferGetHeight(p); var g: [UInt8] = []; for y in stride(from: 4, to: h, by: 12) { for x in stride(from: 4, to: w, by: 12) { g.append(b[y * st + x]) } }; CVPixelBufferUnlockBaseAddress(p, .readOnly)
    let m = Double(g.reduce(0) { $0 + Int($1) }) / Double(g.count); lo = min(lo, m); hi = max(hi, m); if m < 24 { dark.append(n) }; if g == prev { same += 1 }; prev = g
    for (k, q) in want.enumerated() where q == n { let im = ctx.createCGImage(CIImage(cvPixelBuffer: p), from: CGRect(x: 0, y: 0, width: w, height: h))!; sheet.interpolationQuality = .high; sheet.draw(im, in: CGRect(x: (k % cols) * W, y: (rows - 1 - k / cols) * H, width: W, height: H)) }; n += 1 }
  let mb = Double((try FileManager.default.attributesOfItem(atPath: url.path)[.size] as! NSNumber).intValue) / 1e6
  print(String(format: "%@ %@ %.0fx%.0f, %.3f s, %.2f frames a second, %d frames decoded, %.1f MB, playable %@, reader %@", url.lastPathComponent, code, size.width, size.height, dur.seconds, fps, n, mb, play ? "yes" : "NO", r.status == .completed ? "finished" : "FAILED \(String(describing: r.error))")); print(String(format: "luma %.0f to %.0f (black is 16), black frames %d, repeated frames %d, uneven gaps %d", lo, hi, dark.count, same, gaps))
  if a.count > 2 { try NSBitmapImageRep(cgImage: sheet.makeImage()!).representation(using: .jpeg, properties: [.compressionFactor: 0.85])!.write(to: URL(fileURLWithPath: a[2])) }
  sem.signal()
}
sem.wait()
