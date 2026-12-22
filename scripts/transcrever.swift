import Speech
import AVFoundation
@main struct M { static func main() async throws {
  let inst = await SpeechTranscriber.installedLocales.map{$0.identifier(.bcp47)}
  print("installed:", inst)
  guard inst.contains("pt-BR") else { return }
  let t = SpeechTranscriber(locale: Locale(identifier:"pt-BR"), transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange])
  let an = SpeechAnalyzer(modules:[t])
  let f = try AVAudioFile(forReading: URL(fileURLWithPath:CommandLine.arguments[1]))
  async let res: Void = { for try await r in t.results { for run in r.text.runs { if let tr = run.audioTimeRange { print(String(format:"%.2f %.2f", tr.start.seconds, tr.end.seconds), String(r.text[run.range].characters)) } } } }()
  if let last = try await an.analyzeSequence(from: f) { try await an.finalizeAndFinish(through: last) }
  try await res
}}
