import SwiftUI
import WidgetKit

// Reads the three numbers the app writes to the shared App Group (see src/lib/widget.ts). No network, no health data.
private let group = UserDefaults(suiteName: "group.com.zoistek.dropasize")

struct Entry: TimelineEntry {
  let date: Date
  let kcalLeft: Int
  let steps: Int
  let streak: Int
}

struct Provider: TimelineProvider {
  func placeholder(in context: Context) -> Entry { Entry(date: Date(), kcalLeft: 650, steps: 5400, streak: 6) }
  func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) { completion(read()) }
  func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
    // The app reloads the widget whenever the numbers change; refresh hourly as a fallback.
    completion(Timeline(entries: [read()], policy: .after(Date().addingTimeInterval(3600))))
  }
  private func read() -> Entry {
    Entry(
      date: Date(),
      kcalLeft: group?.integer(forKey: "kcalLeft") ?? 0,
      steps: group?.integer(forKey: "steps") ?? 0,
      streak: group?.integer(forKey: "streak") ?? 0
    )
  }
}

struct Stat: View {
  let value: String
  let label: String
  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      Text(value).font(.title2.weight(.bold)).minimumScaleFactor(0.6).lineLimit(1)
      Text(label).font(.caption).foregroundStyle(.secondary)
    }
  }
}

struct WidgetView: View {
  @Environment(\.widgetFamily) var family
  let entry: Entry
  var kcal: String { entry.kcalLeft >= 0 ? "\(entry.kcalLeft)" : "+\(-entry.kcalLeft)" }
  var kcalLabel: String { entry.kcalLeft >= 0 ? "kcal left" : "kcal over" }
  var body: some View {
    Group {
      if family == .systemSmall {
        VStack(alignment: .leading, spacing: 8) {
          Stat(value: kcal, label: kcalLabel)
          HStack { Stat(value: "\(entry.steps)", label: "steps"); Spacer(); Stat(value: "\(entry.streak)", label: "day streak") }
        }
      } else {
        HStack(spacing: 16) {
          Stat(value: kcal, label: kcalLabel)
          Stat(value: "\(entry.steps)", label: "steps")
          Stat(value: "\(entry.streak)", label: "day streak")
        }
      }
    }
    .accessibilityElement(children: .combine)
    .containerBackground(.fill.tertiary, for: .widget)
    .widgetURL(URL(string: "dropasizeapp://today"))
  }
}

@main
struct DropASizeWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "DropASizeWidget", provider: Provider()) { WidgetView(entry: $0) }
      .configurationDisplayName("DropASize")
      .description("Calories left, steps and your streak.")
      .supportedFamilies([.systemSmall, .systemMedium])
  }
}
