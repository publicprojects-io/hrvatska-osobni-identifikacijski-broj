// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "hrvatska-osobni-identifikacijski-broj-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsHrvatskaOsobniIdentifikacijskiBroj", targets: ["PublicProjectsHrvatskaOsobniIdentifikacijskiBroj"]),
    ],
    targets: [
        .target(name: "PublicProjectsHrvatskaOsobniIdentifikacijskiBroj", path: "implementations/swift/Sources/PublicProjectsHrvatskaOsobniIdentifikacijskiBroj"),
        .testTarget(name: "PublicProjectsHrvatskaOsobniIdentifikacijskiBrojTests", dependencies: ["PublicProjectsHrvatskaOsobniIdentifikacijskiBroj"], path: "implementations/swift/Tests/PublicProjectsHrvatskaOsobniIdentifikacijskiBrojTests"),
    ]
)
