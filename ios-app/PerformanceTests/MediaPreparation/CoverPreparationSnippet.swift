// Run in NativeGroupCover.swift using Xcode RunCodeSnippet (not a test target).
let renderer = UIGraphicsImageRenderer(size: CGSize(width: 1200, height: 600))
let bytes = renderer.jpegData(withCompressionQuality: 0.85) { context in
    UIColor.systemTeal.setFill()
    context.fill(CGRect(x: 0, y: 0, width: 1200, height: 600))
}
let start = CFAbsoluteTimeGetCurrent()
var total = 0
for _ in 0..<200 {
    autoreleasepool {
        if let image = UIImage(data: bytes) { total += Int(image.size.width) }
    }
}
print("200 constructions: \(CFAbsoluteTimeGetCurrent() - start), checksum: \(total), bytes: \(bytes.count)")
let retained = UIImage(data: bytes)
let reusedStart = CFAbsoluteTimeGetCurrent()
var reused = 0
for _ in 0..<200 { reused += Int(retained?.size.width ?? 0) }
print("200 reads: \(CFAbsoluteTimeGetCurrent() - reusedStart), checksum: \(reused)")
let format = UIGraphicsImageRendererFormat()
format.scale = 1
let boundedBytes = UIGraphicsImageRenderer(size: CGSize(width: 1200, height: 600), format: format)
    .jpegData(withCompressionQuality: 0.85) { context in
        UIColor.systemTeal.setFill()
        context.fill(CGRect(x: 0, y: 0, width: 1200, height: 600))
    }
let thumbnail = try NativeCoverSelection.thumbnailData(boundedBytes)
if let source = UIImage(data: thumbnail) {
    let prepared = await source.byPreparingForDisplay()
    print("source \(source.size), prepared \(String(describing: prepared?.size)), orientation \(String(describing: prepared?.imageOrientation.rawValue)), bytes \(thumbnail.count)")
    let weakReference = NSMapTable<NSString, UIImage>.strongToWeakObjects()
    do {
        let transient = await source.byPreparingForDisplay()
        weakReference.setObject(transient, forKey: "visible")
    }
    print("released: \(weakReference.object(forKey: "visible") == nil)")
}
print("malformed rejected: \(UIImage(data: Data([0, 1, 2])) == nil)")
