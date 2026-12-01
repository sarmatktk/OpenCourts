"""Temporary simulator-only credential adapter. Restore validates the exact patched hash."""
from pathlib import Path
import hashlib,json,sys
root=Path(__file__).resolve().parents[2]; src=root/'ios-app/NativeAccount.swift'
state=Path('/private/tmp/opencourts-inbox-ui-harness');state.mkdir(exist_ok=True)
def digest(b):return hashlib.sha256(b).hexdigest()
if sys.argv[1]=='apply':
 b=src.read_bytes();s=b.decode()
 if (state/'state.json').exists():raise SystemExit('Existing harness state; restore first')
 for anchor in ['nonisolated private enum NativeKeychain {', 'static func read() throws -> NativeCredential? {', 'static func save(_ credential: NativeCredential) throws {', 'static func clear() {']:
  if s.count(anchor)!=1:raise SystemExit('Expected one source anchor: '+anchor)
 gate='''    #if DEBUG && targetEnvironment(simulator)
    private static var inboxUIFixture: Bool {
        ProcessInfo.processInfo.environment["OPENCOURTS_INBOX_UI_FIXTURE"] == "1" &&
            ["localhost", "127.0.0.1"].contains(NativeCommunityAPI.origin.host ?? "")
    }
    #endif
'''
 s=s.replace('nonisolated private enum NativeKeychain {','nonisolated private enum NativeKeychain {\n'+gate)
 s=s.replace('static func read() throws -> NativeCredential? {','''static func read() throws -> NativeCredential? {
        #if DEBUG && targetEnvironment(simulator)
        if inboxUIFixture && ProcessInfo.processInfo.environment["OPENCOURTS_UI_FIXTURE_SIGNED_OUT"] == "1" { return nil }
        if inboxUIFixture { return NativeCredential(token: "synthetic-inbox-ui", csrfToken: "synthetic-csrf", expiresAt: Date().addingTimeInterval(3600).timeIntervalSince1970 * 1000) }
        #endif''')
 for signature in ['static func save(_ credential: NativeCredential) throws {','static func clear() {']:
  s=s.replace(signature,signature+'\n        #if DEBUG && targetEnvironment(simulator)\n        if inboxUIFixture { return }\n        #endif')
 (state/'original.swift').write_bytes(b);(state/'state.json').write_text(json.dumps({'original':digest(b),'patched':digest(s.encode())}));src.write_text(s)
 print('Applied gated synthetic adapter; original SHA256',digest(b))
elif sys.argv[1]=='restore':
 meta=json.loads((state/'state.json').read_text());b=(state/'original.swift').read_bytes()
 if digest(src.read_bytes())!=meta['patched'] or digest(b)!=meta['original']:raise SystemExit('Hash mismatch: refusing restore')
 src.write_bytes(b);(state/'state.json').unlink();print('Restored original SHA256',digest(b))
