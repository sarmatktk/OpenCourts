import AppKit
import Foundation

private let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
private let base = root.appendingPathComponent("MarketingAssets/AppStore")
private let logoURL = root.appendingPathComponent("ios-app/Assets.xcassets/OpenCourtsLogo.imageset/logo.png")
private let green = NSColor(srgbRed: 18.0 / 255, green: 61.0 / 255, blue: 50.0 / 255, alpha: 1)
private let cream = NSColor(srgbRed: 246.0 / 255, green: 247.0 / 255, blue: 240.0 / 255, alpha: 1)
private let white = NSColor.white

private struct Item {
    let source: String
    let title: String
    let subtitle: String
    let filename: String
    let sport: String
}

private func font(_ size: CGFloat, _ weight: NSFont.Weight) -> NSFont { NSFont.systemFont(ofSize: size, weight: weight) }

private func drawText(_ value: String, rect: NSRect, size: CGFloat, color: NSColor, weight: NSFont.Weight = .regular, left: Bool = false) {
    let p = NSMutableParagraphStyle()
    p.alignment = left ? .left : .center
    p.lineBreakMode = .byWordWrapping
    (value as NSString).draw(in: rect, withAttributes: [.font: font(size, weight), .foregroundColor: color, .paragraphStyle: p])
}

private func canvas(_ width: Int, _ height: Int, _ draw: (NSRect) -> Void) throws -> NSBitmapImageRep {
    let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    let nsContext = NSGraphicsContext(cgContext: context, flipped: false)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = nsContext
    nsContext.imageInterpolation = .high
    draw(NSRect(x: 0, y: 0, width: width, height: height))
    nsContext.flushGraphics()
    NSGraphicsContext.restoreGraphicsState()
    return NSBitmapImageRep(cgImage: context.makeImage()!)
}

private func save(_ rep: NSBitmapImageRep, _ relative: String) throws {
    let url = base.appendingPathComponent(relative)
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    try rep.representation(using: .png, properties: [:])!.write(to: url)
}

private func sourceImage(_ path: String) -> NSImage? { NSImage(contentsOf: base.appendingPathComponent(path)) }

private func brand(_ width: CGFloat, y: CGFloat, on color: NSColor) {
    if let logo = NSImage(contentsOf: logoURL) {
        logo.draw(in: NSRect(x: width / 2 - 270, y: y - 6, width: 88, height: 88), from: .zero, operation: .sourceOver, fraction: 1)
    }
    drawText("OpenCourts", rect: NSRect(x: width / 2 - 165, y: y + 10, width: 385, height: 70), size: 54, color: color, weight: .semibold, left: true)
}

private func cropDuo(_ image: NSImage, into rect: NSRect) {
    guard let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return }
    // The Duo capture includes a system status rail at right. Crop that rail and
    // preserve the app's native aspect ratio when fitting it into the device.
    let cropWidth = min(cg.width, Int(Double(cg.height) * 0.57))
    let crop = cg.cropping(to: CGRect(x: 0, y: 0, width: cropWidth, height: cg.height)) ?? cg
    let cropped = NSImage(cgImage: crop, size: NSSize(width: crop.width, height: crop.height))
    let ratio = CGFloat(crop.width) / CGFloat(crop.height)
    let targetRatio = rect.width / rect.height
    var fit = rect
    if ratio > targetRatio {
        fit.size.height = rect.width / ratio
        fit.origin.y += (rect.height - fit.height) / 2
    } else {
        fit.size.width = rect.height * ratio
        fit.origin.x += (rect.width - fit.width) / 2
    }
    NSColor.black.setFill(); rect.fill()
    cropped.draw(in: fit, from: .zero, operation: .sourceOver, fraction: 1)
}

private func renderCommunity(_ item: Item, isPad: Bool, category: String) throws -> String {
    let width = isPad ? 2064 : 1206
    let height = isPad ? 2752 : 2622
    let deviceFolder = isPad ? "Final/iPad" : "Final/iPhone"
    let folder = "\(deviceFolder)/Community/\(item.sport)/en-US"
    let output = "\(folder)/\(item.filename)"
    let rep = try canvas(width, height) { bounds in
        cream.setFill(); bounds.fill()
        brand(bounds.width, y: isPad ? 2570 : 2460, on: green)
        drawText("\(item.sport.uppercased()) \(category.uppercased())", rect: NSRect(x: 0, y: isPad ? 2470 : 2350, width: bounds.width, height: 34), size: 22, color: green.withAlphaComponent(0.7), weight: .semibold)
        drawText(item.title, rect: NSRect(x: 65, y: isPad ? 2315 : 2180, width: bounds.width - 130, height: 120), size: isPad ? 72 : 76, color: green, weight: .bold)
        drawText(item.subtitle, rect: NSRect(x: 100, y: isPad ? 2250 : 2115, width: bounds.width - 200, height: 54), size: isPad ? 34 : 34, color: green.withAlphaComponent(0.8), weight: .medium)
        let frame = isPad ? NSRect(x: 145, y: 100, width: 1774, height: 2090) : NSRect(x: 130, y: 80, width: 946, height: 2015)
        NSColor.black.setFill(); NSBezierPath(roundedRect: frame, xRadius: isPad ? 65 : 100, yRadius: isPad ? 65 : 100).fill()
        let screen = frame.insetBy(dx: 14, dy: 14)
        if let shot = sourceImage(item.source) {
            NSGraphicsContext.saveGraphicsState()
            NSBezierPath(roundedRect: screen, xRadius: isPad ? 52 : 86, yRadius: isPad ? 52 : 86).addClip()
            let sourceSize = shot.size
            let scale = min(screen.width / sourceSize.width, screen.height / sourceSize.height)
            let fitted = NSRect(x: screen.midX - sourceSize.width * scale / 2, y: screen.midY - sourceSize.height * scale / 2, width: sourceSize.width * scale, height: sourceSize.height * scale)
            shot.draw(in: fitted, from: .zero, operation: .sourceOver, fraction: 1)
            NSGraphicsContext.restoreGraphicsState()
        }
    }
    try save(rep, output)
    return output
}

private func renderDuo(_ item: Item, variant: String, width: Int, height: Int) throws -> String {
    let output = "Final/OtherSupportedDevices/iPhone-Duo/\(variant)/en-US/\(item.filename)"
    let rep = try canvas(width, height) { bounds in
        cream.setFill(); bounds.fill()
        brand(bounds.width, y: CGFloat(height) - CGFloat(height) * 0.105, on: green)
        drawText("TENNIS  ·  PICKLEBALL", rect: NSRect(x: 0, y: CGFloat(height) * 0.79, width: bounds.width, height: CGFloat(height) * 0.022), size: CGFloat(width) * 0.018, color: green.withAlphaComponent(0.7), weight: .semibold)
        drawText(item.title, rect: NSRect(x: CGFloat(width) * 0.07, y: CGFloat(height) * 0.70, width: CGFloat(width) * 0.86, height: CGFloat(height) * 0.08), size: CGFloat(width) * 0.055, color: green, weight: .bold)
        drawText(item.subtitle, rect: NSRect(x: CGFloat(width) * 0.08, y: CGFloat(height) * 0.66, width: CGFloat(width) * 0.84, height: CGFloat(height) * 0.04), size: CGFloat(width) * 0.025, color: green.withAlphaComponent(0.8), weight: .medium)
        let device = NSRect(x: CGFloat(width) * 0.225, y: CGFloat(height) * 0.035, width: CGFloat(width) * 0.55, height: CGFloat(height) * 0.66)
        NSColor.black.setFill(); NSBezierPath(roundedRect: device, xRadius: CGFloat(width) * 0.04, yRadius: CGFloat(width) * 0.04).fill()
        if let shot = sourceImage(item.source) {
            cropDuo(shot, into: device.insetBy(dx: 5, dy: 5))
        }
    }
    try save(rep, output)
    return output
}

private func contactSheet(_ files: [String], output: String, columns: Int, thumbW: Int, thumbH: Int) throws {
    let rows = (files.count + columns - 1) / columns
    let margin = 36, gutter = 24
    let width = margin * 2 + columns * thumbW + (columns - 1) * gutter
    let height = margin * 2 + rows * (thumbH + 54) + (rows - 1) * gutter
    let rep = try canvas(width, height) { _ in
        cream.setFill(); NSRect(x: 0, y: 0, width: width, height: height).fill()
        for (i, path) in files.enumerated() {
            let col = i % columns, row = i / columns
            let x = CGFloat(margin + col * (thumbW + gutter))
            let y = CGFloat(height - margin - (row + 1) * (thumbH + 54) - row * gutter)
            if let im = sourceImage(path) { im.draw(in: NSRect(x: x, y: y, width: CGFloat(thumbW), height: CGFloat(thumbH)), from: .zero, operation: .sourceOver, fraction: 1) }
            let label = URL(fileURLWithPath: path).deletingPathExtension().lastPathComponent
            drawText(label, rect: NSRect(x: x, y: y - 43, width: CGFloat(thumbW), height: 34), size: 16, color: green, weight: .semibold, left: true)
        }
    }
    try save(rep, output)
}

do {
    let communityItems = [
        (Item(source: "RawScreenshots/LatestCapture/iPhone/Community/tennis-groups-diagnostic.png", title: "Find your tennis community", subtitle: "Meet local players through public groups.", filename: "01-find-your-tennis-community.png", sport: "Tennis"), false, "Groups"),
        (Item(source: "RawScreenshots/LatestCapture/iPhone/Community/tennis-players-signin-diagnostic.png", title: "Find players for your next game", subtitle: "View player profiles and invite them to play.", filename: "02-find-tennis-players.png", sport: "Tennis"), false, "Players"),
        (Item(source: "RawScreenshots/LatestCapture/iPhone/Community/pickleball-players-signin-diagnostic.png", title: "Find pickleball players", subtitle: "View player profiles and invite them to play.", filename: "01-find-pickleball-players.png", sport: "Pickleball"), false, "Players"),
        (Item(source: "RawScreenshots/LatestCapture/iPad/Community/Tennis-Groups.png", title: "Meet your tennis community", subtitle: "Explore local groups and shared interests.", filename: "04-meet-your-tennis-community.png", sport: "Tennis"), true, "Groups"),
        (Item(source: "RawScreenshots/LatestCapture/iPad/Community/Tennis-Players-SignInGate.png", title: "Find players for your next game", subtitle: "View player profiles and invite them to play.", filename: "05-find-tennis-players.png", sport: "Tennis"), true, "Players"),
        (Item(source: "RawScreenshots/LatestCapture/iPad/Community/Pickleball-Players-SignInGate.png", title: "Find pickleball players", subtitle: "View player profiles and invite them to play.", filename: "01-find-pickleball-players.png", sport: "Pickleball"), true, "Players")
    ]
    var communityFiles: [String] = []
    for (item, isPad, category) in communityItems { communityFiles.append(try renderCommunity(item, isPad: isPad, category: category)) }

    let duoItems = [
        Item(source: "RawScreenshots/LatestCapture/iPhone-Duo/en-US/01-tennis-map.png", title: "Find tennis courts nearby", subtitle: "Explore courts on an interactive map.", filename: "01-find-tennis-courts-nearby.png", sport: "Tennis"),
        Item(source: "RawScreenshots/LatestCapture/iPhone-Duo/en-US/02-pickleball-map.png", title: "Pickleball around you", subtitle: "Explore nearby courts on the map.", filename: "02-pickleball-around-you.png", sport: "Pickleball"),
        Item(source: "RawScreenshots/LatestCapture/iPhone-Duo/en-US/04-tennis-groups.png", title: "Find your tennis community", subtitle: "Browse local public groups.", filename: "03-find-your-tennis-community.png", sport: "Tennis"),
        Item(source: "RawScreenshots/LatestCapture/iPhone-Duo/en-US/07-pickleball-courts-list.png", title: "Browse pickleball courts", subtitle: "Compare nearby court options.", filename: "04-browse-pickleball-courts.png", sport: "Pickleball")
    ]
    var outerFiles: [String] = [], innerFiles: [String] = []
    for item in duoItems {
        outerFiles.append(try renderDuo(item, variant: "Outer", width: 1398, height: 2034))
        innerFiles.append(try renderDuo(item, variant: "Inner", width: 2007, height: 2853))
    }
    try contactSheet(Array(communityFiles.prefix(3)), output: "ContactSheets/iPhone-Community-en-US-contact-sheet.png", columns: 3, thumbW: 300, thumbH: 650)
    try contactSheet(Array(communityFiles.suffix(3)), output: "ContactSheets/iPad-Community-en-US-contact-sheet.png", columns: 3, thumbW: 360, thumbH: 480)
    try contactSheet(outerFiles, output: "ContactSheets/iPhone-Duo-Outer-en-US-contact-sheet.png", columns: 2, thumbW: 310, thumbH: 450)
    try contactSheet(innerFiles, output: "ContactSheets/iPhone-Duo-Inner-en-US-contact-sheet.png", columns: 2, thumbW: 310, thumbH: 450)
    print("Rendered Tennis Groups for iPhone and iPad, plus four Duo screenshots for outer and inner displays.")
} catch {
    fputs("Community/Duo render failed: \(error)\n", stderr)
    exit(1)
}
