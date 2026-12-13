import AppKit
import Foundation

private let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
private let base = root.appendingPathComponent("MarketingAssets/AppStore")
private let iconURL = root.appendingPathComponent("ios-app/Assets.xcassets/OpenCourtsLogo.imageset/logo.png")
private let deepGreen = NSColor(srgbRed: 18.0 / 255, green: 61.0 / 255, blue: 50.0 / 255, alpha: 1)
private let lime = NSColor(srgbRed: 220.0 / 255, green: 233.0 / 255, blue: 175.0 / 255, alpha: 1)
private let cream = NSColor(srgbRed: 246.0 / 255, green: 247.0 / 255, blue: 240.0 / 255, alpha: 1)
private let white = NSColor.white

private struct PhoneSlide {
    let source: String
    let title: String
    let subtitle: String
}

private struct TabletSlide {
    let source: String
    let title: String
    let subtitle: String
}

private let phoneSlides = [
    PhoneSlide(source: "RawScreenshots/LatestCapture/iPhone/01-map-home-raw.png", title: "Find courts near you", subtitle: "A clearer way to get out and play."),
    PhoneSlide(source: "RawScreenshots/LatestCapture/iPhone/04-court-details-raw.png", title: "Know more before you go", subtitle: "Get the details and directions in one place."),
    PhoneSlide(source: "RawScreenshots/LatestCapture/iPhone/05-game-feed-raw.png", title: "Make your next match happen", subtitle: "Find local games with room to join."),
    PhoneSlide(source: "RawScreenshots/LatestCapture/iPhone/03-courts-list-raw.png", title: "Compare courts at a glance", subtitle: "Lighting, court count and access details."),
    PhoneSlide(source: "RawScreenshots/LatestCapture/iPhone/02-selected-court-map-raw.png", title: "See the courts around you", subtitle: "Explore nearby places on one map."),
    PhoneSlide(source: "RawScreenshots/Existing/iPhone/05-court-search-sheet.png", title: "Search by place or ZIP", subtitle: "Look up courts for your next trip."),
    PhoneSlide(source: "RawScreenshots/Existing/iPhone/02-courts-list.png", title: "Scan the details that matter", subtitle: "Compare distance, lighting and court count."),
    PhoneSlide(source: "RawScreenshots/Existing/iPhone/03-court-detail.png", title: "Get directions to the court", subtitle: "Check access and court features before you go.")
]

private let tabletSlides = [
    TabletSlide(source: "RawScreenshots/LatestCapture/iPad/01-courts-split-view-raw.png", title: "Your local courts, in view", subtitle: "Browse a court list beside the map."),
    TabletSlide(source: "RawScreenshots/LatestCapture/iPad/02-find-games-raw.png", title: "Find a game that fits", subtitle: "See upcoming community games and open spots."),
    TabletSlide(source: "RawScreenshots/LatestCapture/iPad/03-groups-raw.png", title: "Meet your tennis community", subtitle: "Explore local groups and shared interests.")
]

private let pickleballSlides = [
    PhoneSlide(source: "RawScreenshots/LatestCapture/Pickleball/01-pickleball-map-raw.png", title: "Pickleball around you", subtitle: "Explore nearby courts on the map."),
    PhoneSlide(source: "RawScreenshots/LatestCapture/Pickleball/02-pickleball-courts-raw.png", title: "Browse pickleball courts", subtitle: "See nearby court options in one list.")
]

private func image(_ relative: String) -> NSImage? {
    NSImage(contentsOf: base.appendingPathComponent(relative))
}

private func font(_ size: CGFloat, weight: NSFont.Weight = .regular) -> NSFont {
    NSFont.systemFont(ofSize: size, weight: weight)
}

private func text(_ value: String, in rect: NSRect, size: CGFloat, color: NSColor, weight: NSFont.Weight = .regular, alignment: NSTextAlignment = .center, tracking: CGFloat = 0) {
    let paragraph = NSMutableParagraphStyle()
    paragraph.alignment = alignment
    paragraph.lineBreakMode = .byWordWrapping
    var attrs: [NSAttributedString.Key: Any] = [.font: font(size, weight: weight), .foregroundColor: color, .paragraphStyle: paragraph]
    if tracking != 0 { attrs[.kern] = tracking }
    (value as NSString).draw(in: rect, withAttributes: attrs)
}

private func rounded(_ rect: NSRect, radius: CGFloat, fill: NSColor, stroke: NSColor? = nil, line: CGFloat = 1) {
    let path = NSBezierPath(roundedRect: rect, xRadius: radius, yRadius: radius)
    fill.setFill()
    path.fill()
    if let stroke {
        stroke.setStroke()
        path.lineWidth = line
        path.stroke()
    }
}

private func drawBrand(in width: CGFloat, topY: CGFloat, on color: NSColor) {
    if let icon = NSImage(contentsOf: iconURL) {
        icon.draw(in: NSRect(x: width / 2 - 270, y: topY - 10, width: 88, height: 88), from: .zero, operation: .sourceOver, fraction: 1)
    }
    text("OpenCourts", in: NSRect(x: width / 2 - 165, y: topY + 6, width: 380, height: 68), size: 54, color: color, weight: .semibold, alignment: .left)
}

private func drawCleanStatusBar(in screenRect: NSRect) {
    NSColor.black.setFill()
    NSRect(x: screenRect.minX, y: screenRect.maxY - 112, width: screenRect.width, height: 112).fill()
    text("9:41", in: NSRect(x: screenRect.minX + 36, y: screenRect.maxY - 48, width: 90, height: 30), size: 22, color: white, weight: .semibold, alignment: .left)
}

private func drawDeviceScreen(_ source: String, frame: NSRect, radius: CGFloat, border: CGFloat) {
    let screen = frame.insetBy(dx: border, dy: border)
    rounded(frame, radius: radius, fill: NSColor(srgbRed: 0.025, green: 0.03, blue: 0.028, alpha: 1), stroke: NSColor(srgbRed: 0.25, green: 0.29, blue: 0.27, alpha: 1), line: 3)
    if let shot = image(source) {
        let path = NSBezierPath(roundedRect: screen, xRadius: max(14, radius - border), yRadius: max(14, radius - border))
        NSGraphicsContext.saveGraphicsState()
        path.addClip()
        shot.draw(in: screen, from: .zero, operation: .sourceOver, fraction: 1)
        if source.contains("LatestCapture/iPhone/") || source.contains("LatestCapture/Pickleball/") { drawCleanStatusBar(in: screen) }
        NSGraphicsContext.restoreGraphicsState()
    }
}

private func savePNG(_ rep: NSBitmapImageRep, to relative: String) throws {
    let url = base.appendingPathComponent(relative)
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    guard let data = rep.representation(using: .png, properties: [:]) else { throw NSError(domain: "OpenCourtsArtwork", code: 1) }
    try data.write(to: url)
}

private func canvas(width: Int, height: Int, _ draw: (NSRect) -> Void) throws -> NSBitmapImageRep {
    let pixels = UnsafeMutableRawPointer.allocate(byteCount: width * height * 4, alignment: 16)
    defer { pixels.deallocate() }
    guard let cg = CGContext(data: pixels, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue),
          let image = cg.makeImage() else { throw NSError(domain: "OpenCourtsArtwork", code: 2) }
    let context = NSGraphicsContext(cgContext: cg, flipped: false)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = context
    context.imageInterpolation = .high
    draw(NSRect(x: 0, y: 0, width: width, height: height))
    context.flushGraphics()
    NSGraphicsContext.restoreGraphicsState()
    guard let result = cg.makeImage() else { throw NSError(domain: "OpenCourtsArtwork", code: 3) }
    _ = image
    return NSBitmapImageRep(cgImage: result)
}

private func drawCourtLines(in rect: NSRect, color: NSColor, lineWidth: CGFloat) {
    color.setStroke()
    let path = NSBezierPath()
    path.lineWidth = lineWidth
    path.move(to: NSPoint(x: rect.minX + rect.width * 0.08, y: rect.minY + rect.height * 0.16))
    path.line(to: NSPoint(x: rect.maxX - rect.width * 0.08, y: rect.minY + rect.height * 0.16))
    path.move(to: NSPoint(x: rect.minX + rect.width * 0.08, y: rect.maxY - rect.height * 0.16))
    path.line(to: NSPoint(x: rect.maxX - rect.width * 0.08, y: rect.maxY - rect.height * 0.16))
    path.move(to: NSPoint(x: rect.midX, y: rect.minY + rect.height * 0.16))
    path.line(to: NSPoint(x: rect.midX, y: rect.maxY - rect.height * 0.16))
    path.appendOval(in: NSRect(x: rect.midX - rect.height * 0.20, y: rect.midY - rect.height * 0.20, width: rect.height * 0.40, height: rect.height * 0.40))
    path.stroke()
}

private func renderPhoneSlides() throws {
    for (index, slide) in phoneSlides.enumerated() {
        let number = String(format: "%02d", index + 1)
        let slug = slide.title.lowercased().replacingOccurrences(of: " ", with: "-").replacingOccurrences(of: ",", with: "")
        let rel = "Final/iPhone/en-US/\(number)-\(slug).png"
        let rep = try canvas(width: 1206, height: 2622) { bounds in
            cream.setFill(); bounds.fill()
            drawCourtLines(in: bounds.insetBy(dx: 42, dy: 42), color: deepGreen.withAlphaComponent(0.055), lineWidth: 3)
            drawBrand(in: bounds.width, topY: 2460, on: deepGreen)
            text("TENNIS  ·  PICKLEBALL", in: NSRect(x: 0, y: 2350, width: bounds.width, height: 30), size: 21, color: deepGreen.withAlphaComponent(0.7), weight: .semibold, tracking: 2)
            text(slide.title, in: NSRect(x: 70, y: 2184, width: 1066, height: 125), size: 76, color: deepGreen, weight: .bold)
            text(slide.subtitle, in: NSRect(x: 100, y: 2116, width: 1006, height: 54), size: 34, color: deepGreen.withAlphaComponent(0.78), weight: .medium)
            let device = NSRect(x: 130, y: 80, width: 946, height: 2014)
            NSShadow().set()
            drawDeviceScreen(slide.source, frame: device, radius: 104, border: 18)
        }
        try savePNG(rep, to: rel)
    }
}

private func renderTabletSlides() throws {
    for (index, slide) in tabletSlides.enumerated() {
        let number = String(format: "%02d", index + 1)
        let rep = try canvas(width: 2064, height: 2752) { bounds in
            deepGreen.setFill(); bounds.fill()
            drawCourtLines(in: bounds.insetBy(dx: 58, dy: 58), color: lime.withAlphaComponent(0.10), lineWidth: 4)
            drawBrand(in: bounds.width, topY: 2580, on: lime)
            text(slide.title, in: NSRect(x: 140, y: 2410, width: 1784, height: 118), size: 72, color: white, weight: .bold)
            text(slide.subtitle, in: NSRect(x: 180, y: 2346, width: 1704, height: 52), size: 34, color: lime, weight: .medium)
            let device = NSRect(x: 207, y: 100, width: 1650, height: 2200)
            drawDeviceScreen(slide.source, frame: device, radius: 80, border: 18)
        }
        let slug = slide.title.lowercased().replacingOccurrences(of: " ", with: "-").replacingOccurrences(of: ",", with: "")
        try savePNG(rep, to: "Final/iPad/en-US/\(number)-\(slug).png")
    }
}

private func renderPickleballSlides() throws {
    for (index, slide) in pickleballSlides.enumerated() {
        let number = String(format: "%02d", index + 1)
        let slug = slide.title.lowercased().replacingOccurrences(of: " ", with: "-").replacingOccurrences(of: ",", with: "")
        let rel = "Final/iPhone/Pickleball/en-US/\(number)-\(slug).png"
        let rep = try canvas(width: 1206, height: 2622) { bounds in
            cream.setFill(); bounds.fill()
            drawCourtLines(in: bounds.insetBy(dx: 42, dy: 42), color: deepGreen.withAlphaComponent(0.055), lineWidth: 3)
            drawBrand(in: bounds.width, topY: 2460, on: deepGreen)
            text("PICKLEBALL", in: NSRect(x: 0, y: 2350, width: bounds.width, height: 30), size: 21, color: deepGreen.withAlphaComponent(0.7), weight: .semibold, tracking: 2)
            text(slide.title, in: NSRect(x: 70, y: 2184, width: 1066, height: 125), size: 76, color: deepGreen, weight: .bold)
            text(slide.subtitle, in: NSRect(x: 100, y: 2116, width: 1006, height: 54), size: 34, color: deepGreen.withAlphaComponent(0.78), weight: .medium)
            let device = NSRect(x: 130, y: 80, width: 946, height: 2014)
            drawDeviceScreen(slide.source, frame: device, radius: 104, border: 18)
        }
        try savePNG(rep, to: rel)
    }
}

private func drawCreativeScreen(_ source: String, in frame: NSRect, radius: CGFloat = 32) {
    rounded(frame, radius: radius, fill: NSColor.black, stroke: lime.withAlphaComponent(0.55), line: 3)
    let screen = frame.insetBy(dx: 8, dy: 8)
    if let shot = image(source) {
        NSGraphicsContext.saveGraphicsState()
        NSBezierPath(roundedRect: screen, xRadius: radius - 8, yRadius: radius - 8).addClip()
        shot.draw(in: screen, from: .zero, operation: .sourceOver, fraction: 1)
        if source.contains("LatestCapture/iPhone/") || source.contains("LatestCapture/Pickleball/") { drawCleanStatusBar(in: screen) }
        NSGraphicsContext.restoreGraphicsState()
    }
}

private func renderHeader() throws -> NSBitmapImageRep {
    let rep = try canvas(width: 3840, height: 1646) { bounds in
        deepGreen.setFill(); bounds.fill()
        drawCourtLines(in: bounds.insetBy(dx: 30, dy: 26), color: lime.withAlphaComponent(0.11), lineWidth: 4)
        let safe = NSRect(x: 1097, y: 493, width: 1646, height: 661)
        if let icon = NSImage(contentsOf: iconURL) {
            icon.draw(in: NSRect(x: safe.minX + 26, y: safe.minY + 466, width: 92, height: 92), from: .zero, operation: .sourceOver, fraction: 1)
        }
        text("OpenCourts", in: NSRect(x: safe.minX + 150, y: safe.minY + 470, width: 640, height: 74), size: 62, color: white, weight: .bold, alignment: .left)
        text("Tennis & pickleball,\nright around you.", in: NSRect(x: safe.minX + 28, y: safe.minY + 270, width: 790, height: 150), size: 54, color: lime, weight: .bold, alignment: .left)
        text("Find nearby courts and local games.", in: NSRect(x: safe.minX + 30, y: safe.minY + 88, width: 760, height: 60), size: 30, color: white.withAlphaComponent(0.85), weight: .medium, alignment: .left)
        drawCreativeScreen("RawScreenshots/LatestCapture/iPhone/Community/tennis-groups-diagnostic.png", in: NSRect(x: safe.maxX - 690, y: safe.minY + 36, width: 300, height: 610), radius: 30)
        drawCreativeScreen("RawScreenshots/LatestCapture/Pickleball/02-pickleball-courts-raw.png", in: NSRect(x: safe.maxX - 360, y: safe.minY + 36, width: 300, height: 610), radius: 30)
        text("TENNIS", in: NSRect(x: safe.maxX - 690, y: safe.minY + 4, width: 300, height: 28), size: 19, color: lime, weight: .bold)
        text("PICKLEBALL", in: NSRect(x: safe.maxX - 360, y: safe.minY + 4, width: 300, height: 28), size: 19, color: lime, weight: .bold)
    }
    try savePNG(rep, to: "CreativeAssets/Header/OpenCourts-Product-Page-Header-3840x1646.png")
    return rep
}

private func renderSearchResults() throws -> NSBitmapImageRep {
    let rep = try canvas(width: 3840, height: 2560) { bounds in
        cream.setFill(); bounds.fill()
        drawCourtLines(in: bounds.insetBy(dx: 30, dy: 30), color: deepGreen.withAlphaComponent(0.06), lineWidth: 5)
        let safe = NSRect(x: 836, y: 765, width: 2168, height: 1030)
        if let icon = NSImage(contentsOf: iconURL) {
            icon.draw(in: NSRect(x: safe.minX + 80, y: safe.maxY - 164, width: 92, height: 92), from: .zero, operation: .sourceOver, fraction: 1)
        }
        text("OpenCourts", in: NSRect(x: safe.minX + 196, y: safe.maxY - 152, width: 660, height: 100), size: 82, color: deepGreen, weight: .bold, alignment: .left)
        text("Tennis & pickleball,\nall courts in one place.", in: NSRect(x: safe.minX + 84, y: safe.maxY - 420, width: 1120, height: 190), size: 66, color: deepGreen, weight: .bold, alignment: .left)
        text("Explore nearby places to play.", in: NSRect(x: safe.minX + 84, y: safe.minY + 205, width: 1020, height: 70), size: 37, color: deepGreen.withAlphaComponent(0.80), weight: .medium, alignment: .left)
        drawCreativeScreen("RawScreenshots/LatestCapture/iPhone/Community/tennis-groups-diagnostic.png", in: NSRect(x: safe.maxX - 900, y: safe.minY + 112, width: 390, height: 820), radius: 42)
        drawCreativeScreen("RawScreenshots/LatestCapture/Pickleball/02-pickleball-courts-raw.png", in: NSRect(x: safe.maxX - 440, y: safe.minY + 112, width: 390, height: 820), radius: 42)
        text("TENNIS", in: NSRect(x: safe.maxX - 900, y: safe.maxY - 84, width: 390, height: 38), size: 26, color: deepGreen, weight: .bold)
        text("PICKLEBALL", in: NSRect(x: safe.maxX - 440, y: safe.maxY - 84, width: 390, height: 38), size: 26, color: deepGreen, weight: .bold)
    }
    try savePNG(rep, to: "CreativeAssets/SearchResults/OpenCourts-Search-Results-3840x2560.png")
    let small = try canvas(width: 1920, height: 1280) { bounds in
        NSImage(contentsOf: base.appendingPathComponent("CreativeAssets/SearchResults/OpenCourts-Search-Results-3840x2560.png"))?.draw(in: bounds, from: .zero, operation: .sourceOver, fraction: 1)
    }
    try savePNG(small, to: "CreativeAssets/SearchResults/OpenCourts-Search-Results-1920x1280.png")
    return rep
}

private func renderUniversal() throws -> NSBitmapImageRep {
    let rep = try canvas(width: 5244, height: 2950) { bounds in
        deepGreen.setFill(); bounds.fill()
        drawCourtLines(in: bounds.insetBy(dx: 28, dy: 28), color: lime.withAlphaComponent(0.10), lineWidth: 5)
        let safe = NSRect(x: 1921, y: 660, width: 1402, height: 962)
        if let icon = NSImage(contentsOf: iconURL) {
            icon.draw(in: NSRect(x: safe.minX + 30, y: safe.midY + 225, width: 174, height: 174), from: .zero, operation: .sourceOver, fraction: 1)
        }
        text("OpenCourts", in: NSRect(x: safe.minX + 236, y: safe.midY + 262, width: 720, height: 100), size: 86, color: white, weight: .bold, alignment: .left)
        text("Find your next place to play.", in: NSRect(x: safe.minX + 34, y: safe.midY - 185, width: 900, height: 165), size: 68, color: lime, weight: .bold, alignment: .left)
        text("Nearby courts and local games, together.", in: NSRect(x: safe.minX + 38, y: safe.minY + 120, width: 780, height: 72), size: 33, color: white.withAlphaComponent(0.84), weight: .medium, alignment: .left)
        drawCreativeScreen("RawScreenshots/LatestCapture/iPhone/01-map-home-raw.png", in: NSRect(x: safe.maxX - 400, y: safe.minY + 34, width: 320, height: 690), radius: 38)
    }
    try savePNG(rep, to: "CreativeAssets/Universal/OpenCourts-Universal-5244x2950.png")
    return rep
}

private func makeSafePreview(_ source: String, output: String, rect: NSRect, width: Int, height: Int) throws {
    guard let original = NSImage(contentsOf: base.appendingPathComponent(source)) else { return }
    let rep = try canvas(width: width, height: height) { bounds in
        original.draw(in: bounds, from: .zero, operation: .sourceOver, fraction: 1)
        let outline = NSBezierPath(rect: rect)
        outline.lineWidth = max(4, CGFloat(width) / 700)
        outline.setLineDash([max(9, CGFloat(width) / 250), max(8, CGFloat(width) / 260)], count: 2, phase: 0)
        NSColor.systemRed.setStroke()
        outline.stroke()
    }
    try savePNG(rep, to: output)
}

private func contactSheet(_ inputs: [String], output: String, columns: Int, thumbW: Int, thumbH: Int) throws {
    let rows = (inputs.count + columns - 1) / columns
    let margin = 44
    let gutter = 28
    let width = margin * 2 + columns * thumbW + (columns - 1) * gutter
    let height = margin * 2 + rows * (thumbH + 64) + (rows - 1) * gutter
    let rep = try canvas(width: width, height: height) { _ in
        cream.setFill(); NSRect(x: 0, y: 0, width: width, height: height).fill()
        for (index, file) in inputs.enumerated() {
            let col = index % columns
            let row = index / columns
            let x = CGFloat(margin + col * (thumbW + gutter))
            let y = CGFloat(height - margin - (row + 1) * (thumbH + 64) - row * gutter)
            if let im = NSImage(contentsOf: base.appendingPathComponent(file)) {
                rounded(NSRect(x: x - 3, y: y - 3, width: CGFloat(thumbW + 6), height: CGFloat(thumbH + 6)), radius: 16, fill: white, stroke: deepGreen.withAlphaComponent(0.16), line: 2)
                im.draw(in: NSRect(x: x, y: y, width: CGFloat(thumbW), height: CGFloat(thumbH)), from: .zero, operation: .sourceOver, fraction: 1)
            }
            let label = URL(fileURLWithPath: file).deletingPathExtension().lastPathComponent
            text(label, in: NSRect(x: x, y: y - 50, width: CGFloat(thumbW), height: 38), size: 19, color: deepGreen, weight: .semibold, alignment: .left)
        }
    }
    try savePNG(rep, to: output)
}

do {
    try renderPhoneSlides()
    try renderTabletSlides()
    try renderPickleballSlides()
    _ = try renderHeader()
    _ = try renderSearchResults()
    _ = try renderUniversal()

    try makeSafePreview("CreativeAssets/Header/OpenCourts-Product-Page-Header-3840x1646.png", output: "SafeAreaPreviews/Header-safe-area-preview.png", rect: NSRect(x: 1097, y: 493, width: 1646, height: 661), width: 3840, height: 1646)
    try makeSafePreview("CreativeAssets/SearchResults/OpenCourts-Search-Results-3840x2560.png", output: "SafeAreaPreviews/Search-results-safe-area-preview.png", rect: NSRect(x: 836, y: 765, width: 2168, height: 1030), width: 3840, height: 2560)
    try makeSafePreview("CreativeAssets/Universal/OpenCourts-Universal-5244x2950.png", output: "SafeAreaPreviews/Universal-safe-area-preview.png", rect: NSRect(x: 1921, y: 660, width: 1402, height: 962), width: 5244, height: 2950)

    let phoneFiles = phoneSlides.enumerated().map { index, slide in
        let slug = slide.title.lowercased().replacingOccurrences(of: " ", with: "-").replacingOccurrences(of: ",", with: "")
        return "Final/iPhone/en-US/\(String(format: "%02d", index + 1))-\(slug).png"
    }
    let tabletFiles = tabletSlides.enumerated().map { index, slide in
        let slug = slide.title.lowercased().replacingOccurrences(of: " ", with: "-").replacingOccurrences(of: ",", with: "")
        return "Final/iPad/en-US/\(String(format: "%02d", index + 1))-\(slug).png"
    }
    let pickleballFiles = pickleballSlides.enumerated().map { index, slide in
        let slug = slide.title.lowercased().replacingOccurrences(of: " ", with: "-").replacingOccurrences(of: ",", with: "")
        return "Final/iPhone/Pickleball/en-US/\(String(format: "%02d", index + 1))-\(slug).png"
    }
    try contactSheet(phoneFiles, output: "ContactSheets/iPhone-en-US-contact-sheet.png", columns: 3, thumbW: 300, thumbH: 650)
    try contactSheet(pickleballFiles, output: "ContactSheets/iPhone-Pickleball-en-US-contact-sheet.png", columns: 2, thumbW: 300, thumbH: 650)
    try contactSheet(tabletFiles, output: "ContactSheets/iPad-en-US-contact-sheet.png", columns: 3, thumbW: 360, thumbH: 480)
    let creatives = ["CreativeAssets/Header/OpenCourts-Product-Page-Header-3840x1646.png", "CreativeAssets/SearchResults/OpenCourts-Search-Results-3840x2560.png", "CreativeAssets/Universal/OpenCourts-Universal-5244x2950.png"]
    try contactSheet(creatives, output: "ContactSheets/Creative-assets-contact-sheet.png", columns: 3, thumbW: 460, thumbH: 250)
    print("Rendered \(phoneFiles.count) iPhone slides, \(pickleballFiles.count) pickleball slides, \(tabletFiles.count) iPad slides, and three creative assets.")
} catch {
    fputs("Render failed: \(error)\n", stderr)
    exit(1)
}
