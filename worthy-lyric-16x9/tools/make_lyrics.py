#!/usr/bin/env python3
"""Write lyrics.json: the one source for on-screen text, line ids, violet words (hl) and references.
Edit the LYRICS block below, then run: python3 tools/make_lyrics.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# section: (id, tag, kind, [(text, hl phrases, reference)])
CH = [
    ("Worthy is the Son of God,", ["Worthy", "Son of God,"], "Revelation 5:12"),
    ("Jesus, Lord of all!", ["Jesus,", "Lord of all!"], None),
    ("Born in flesh, yet King of kings,", ["King of kings,"], "Revelation 19:16"),
    ("Before Him we will fall.", [], None),
    ("Fully God and fully man,", ["Fully God"], None),
    ("Emmanuel, the Way,", ["Emmanuel,", "the Way,"], "Matthew 1:23 · John 14:6"),
    ("Let every tongue and every tribe", [], "Revelation 7:9"),
    ("Declare it: Christ is God today!", ["Christ is God today!"], "Philippians 2:10–11"),
    ("Christ is God today!", ["Christ is God today!"], None),  # sung repeat (heard, not in the written lyrics)
]
LYRICS = [
    ("V1", "Verse 1", "verse", [
        ("Before the stars were hung in space,", [], None),
        ("Before the dawn of time,", [], None),
        ("The Word was there with God above,", ["The Word"], "John 1:1–5"),
        ("Himself both God and Light.", ["God", "Light."], None),
        ("All things were made by His command,", [], None),
        ("Not one thing stands apart,", [], None),
        ("The Maker of the earth and sky", ["The Maker"], "Colossians 1:16–17"),
        ("Holds every world and heart.", [], None),
    ]),
    ("C1", "Chorus", "chorus", CH),
    ("V2", "Verse 2", "verse", [
        ("He left His glory, took our frame,", [], "Philippians 2:6–7"),
        ("A baby in the hay,", [], "Luke 2:7"),
        ("The Infinite became a child", ["The Infinite"], None),
        ("In Bethlehem that day.", [], None),
        ("The fullness of the Godhead dwelt", ["the Godhead"], "Colossians 2:9"),
        ("In Him, in bodily form,", [], None),
        ("The radiance of the Father's light,", ["The radiance"], "Hebrews 1:3"),
        ("Our shelter from the storm.", [], "Isaiah 25:4"),
    ]),
    ("C2", "Chorus", "chorus", [(t, h, None) for t, h, r in CH]),
    ("V3", "Verse 3", "verse", [
        ("We could not climb to reach His throne,", [], None),
        ("Our sin had built a wall,", [], "Isaiah 59:2"),
        ("For holy God must judge all wrong,", [], None),
        ("And we have sinned, each one, each all.", [], "Romans 3:23"),
        ("But Jesus lived the life we couldn't,", [], None),  # no violet in Verse 3 until "He rose" (SPEC color rule),
        ("He bore the wrath we earned,", [], "2 Corinthians 5:21"),
        ("He died, was buried, and He rose,", ["He rose,"], "1 Corinthians 15:3–4"),
        ("And now the way has turned.", [], None),
    ]),
    ("B", "Bridge", "bridge", [
        ("Thomas knelt and cried aloud,", [], None),
        ("“My Lord, my God, it's You!”", ["My Lord,", "my God,"], "John 20:28"),
        ("And Jesus did not turn him back,", ["Jesus"], None),
        ("For every word was true.", [], None),
        ("Come, all who weary, all who stray,", [], "Matthew 11:28"),
        ("Repent and look to Him,", [], "Acts 3:19"),
        ("His mercy is a rushing stream,", [], "Lamentations 3:22–23"),
        ("Whose grace will never dim.", [], None),
    ]),
    ("FC", "Final Chorus", "chorus", [
        ("Worthy is the Son of God,", ["Worthy", "Son of God,"], None),
        ("Jesus, Lord of all!", ["Jesus,", "Lord of all!"], None),
        ("Risen King and Savior near,", ["Risen King", "Savior"], None),
        ("Before Him we will fall.", [], None),
        ("Fully God and fully man,", ["Fully God"], None),
        ("Our Rescuer, our Friend,", ["Our Rescuer,", "our Friend,"], None),
        ("Let every voice and every heart", [], None),
        ("Praise Him world without end!", [], None),
        ("World without end!", [], None),  # sung repeat at about 178.7 s (heard, not written)
    ]),
    # Sung tag after the final chorus: heard on the recording (192.7-210 s), not in the written lyrics
    # (which say "repeat final melodic phrase instrumentally"). The screen shows what is sung.
    ("T", "Tag", "tag", [
        ("Worthy is the Son of God,", ["Worthy", "Son of God,"], None),
        ("Jesus, Lord of all!", ["Jesus,", "Lord of all!"], None),
        ("Risen King and Savior near,", ["Risen King", "Savior"], None),
        ("Before Him we will fall.", [], None),
    ]),
]
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))

def hl_mask(words, phrases):
    mask = [False] * len(words)
    for ph in phrases:
        pw = ph.split()
        for i in range(len(words) - len(pw) + 1):
            if [norm(w) for w in words[i:i + len(pw)]] == [norm(w) for w in pw]:
                for k in range(len(pw)): mask[i + k] = True
                break
        else:
            raise SystemExit(f"hl phrase {ph!r} not found in {' '.join(words)!r}")
    return mask

out = {"title": "Worthy Is the Son of God", "sections": []}
for sid, tag, kind, lines in LYRICS:
    sec = {"id": sid, "tag": tag, "kind": kind, "lines": []}
    for i, (text, hl, ref) in enumerate(lines, 1):
        words = text.split()
        sec["lines"].append({"id": f"{sid}.{i}", "text": text, "words": words,
                             "align": [norm(w) for w in words], "hl": hl_mask(words, hl), "ref": ref})
    out["sections"].append(sec)
json.dump(out, open(os.path.join(ROOT, "lyrics.json"), "w"), indent=1, ensure_ascii=False)
n = sum(len(s["lines"]) for s in out["sections"]); r = sum(1 for s in out["sections"] for l in s["lines"] if l["ref"])
print(f"lyrics.json: {len(out['sections'])} sections, {n} lines, {sum(len(l['words']) for s in out['sections'] for l in s['lines'])} words, {r} references")
