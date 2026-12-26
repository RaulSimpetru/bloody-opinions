// What Blood's window library doesn't tell: whether anyone would see or want the lines to move: 0 to move, 1 out of sight, 2 reduce motion, and 4 more on a dark Mac.
#import <AppKit/AppKit.h>
#import <QuartzCore/CAMetalLayer.h>
void *blood_mac_nswindow(uint64_t host);
// Metal keeps three pictures of the window, 13 MB each at the first size. Two are enough for lines this calm.
static BOOL two_pictures(CALayer *l) {
    if ([l isKindOfClass:CAMetalLayer.class]) { ((CAMetalLayer *)l).maximumDrawableCount = 2; return YES; }
    for (CALayer *s in l.sublayers) if (two_pictures(s)) return YES;
    return NO;
}
uint32_t opinions_still(uint64_t host) {
    NSWindow *w = (__bridge NSWindow *)blood_mac_nswindow(host);
    static BOOL two;
    if (!two && w) two = two_pictures(w.contentView.layer);
    BOOL dark = [[NSApp.effectiveAppearance bestMatchFromAppearancesWithNames:@[NSAppearanceNameAqua, NSAppearanceNameDarkAqua]] isEqual:NSAppearanceNameDarkAqua];
    uint32_t theme = dark ? 4 : 0;
    if (NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion) return theme + 2;
    return theme + (w && !(w.occlusionState & NSWindowOcclusionStateVisible));
}

// Blood's SQLite can't copy a database that is in use; the one macOS ships can. The copy gets its name
// only once it is whole, and the first of the day stays.
// ponytail: copies are never thinned out, at some tens of kilobytes a day.
void opinions_backup(void) {
    @autoreleasepool {
        NSDictionary *env = NSProcessInfo.processInfo.environment;
        NSString *db = env[@"OPINIONS_DB"] ?: [NSHomeDirectory() stringByAppendingPathComponent:@"Library/Application Support/Bloody Opinions/opinions.db"];
        NSFileManager *files = NSFileManager.defaultManager;
        if (![files fileExistsAtPath:db]) return;
        NSDateFormatter *f = [NSDateFormatter new];
        f.locale = [NSLocale localeWithLocaleIdentifier:@"en_US_POSIX"];
        f.dateFormat = @"yyyy-MM-dd";
        NSString *dir = [db.stringByDeletingLastPathComponent stringByAppendingPathComponent:@"Backups"];
        NSString *name = [NSString stringWithFormat:@"%@ %@", [f stringFromDate:NSDate.date], db.lastPathComponent];
        NSString *whole = [dir stringByAppendingPathComponent:name];
        if ([files fileExistsAtPath:whole]) return;
        [files createDirectoryAtPath:dir withIntermediateDirectories:YES attributes:nil error:nil];
        NSString *part = [whole stringByAppendingFormat:@".%d", getpid()];
        NSTask *t = [NSTask new];
        t.executableURL = [NSURL fileURLWithPath:@"/usr/bin/sqlite3"];
        t.arguments = @[@"-cmd", @".timeout 5000", db, [NSString stringWithFormat:@"VACUUM INTO '%@'", [part stringByReplacingOccurrencesOfString:@"'" withString:@"''"]]];
        t.standardOutput = NSFileHandle.fileHandleWithNullDevice;
        t.standardInput = NSFileHandle.fileHandleWithNullDevice;
        if ([t launchAndReturnError:nil]) [t waitUntilExit];
        if (t.processIdentifier && t.terminationStatus == 0 && [files moveItemAtPath:part toPath:whole error:nil]) return;
        [files removeItemAtPath:part error:nil];
        if (![files fileExistsAtPath:whole]) fprintf(stderr, "warning: today's backup of the decisions could not be made\n");
    }
}
