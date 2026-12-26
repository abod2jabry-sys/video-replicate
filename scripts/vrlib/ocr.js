// Reads text off images with the Mac's own reader (Vision). Nothing to build or install:
//   osascript -l JavaScript ocr.js LANGS IMAGE...      one JSON list per image, one per line
//   osascript -l JavaScript ocr.js --langs             the languages this Mac can read
ObjC.import('Vision');
ObjC.import('AppKit');

function supported() {
  const r = $.VNRecognizeTextRequest.alloc.init;
  r.recognitionLevel = 0;
  return ObjC.deepUnwrap(r.supportedRecognitionLanguagesAndReturnError(null)) || [];
}

function read(path, langs) {
  const rep = $.NSImageRep.imageRepWithContentsOfFile(path);
  if (rep.isNil()) throw new Error('cannot open image: ' + path);
  const W = rep.pixelsWide, H = rep.pixelsHigh;
  const req = $.VNRecognizeTextRequest.alloc.init;
  req.recognitionLevel = 0;                 // accurate
  req.usesLanguageCorrection = false;
  if (langs.length) req.recognitionLanguages = $(langs);
  const handler = $.VNImageRequestHandler.alloc.initWithURLOptions($.NSURL.fileURLWithPath(path), $());
  if (!handler.performRequestsError($([req]), null)) throw new Error('could not read: ' + path);
  const out = [];
  for (let i = 0; i < req.results.count; i++) {
    const o = req.results.objectAtIndex(i), c = o.topCandidates(1).objectAtIndex(0), b = o.boundingBox;
    out.push({ text: ObjC.unwrap(c.string), confidence: c.confidence,
               box: [b.origin.x * W, (1 - b.origin.y - b.size.height) * H, b.size.width * W, b.size.height * H] });
  }
  return out;
}

function run(argv) {
  if (argv[0] === '--langs') return JSON.stringify(supported());
  const can = supported(), langs = argv[0].split(',').filter(l => can.includes(l));
  return argv.slice(1).map(p => JSON.stringify(read(p, langs))).join('\n');
}
