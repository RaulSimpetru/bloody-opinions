"""The voice of the film, one file for each sentence: ~/.local/share/uv/tools/mlx-audio/bin/python voice.py. Writes voice/*.wav."""
import numpy as np, wave
from mlx_audio.tts.utils import load_model
SAY = {
    "many": "Many agents work for you at the same time.",
    "each": "Each one asks you questions.",
    "answer": "You answer them all.",
    "forget": "Later, you forget what you answered.",
    "this": "This is Bloody Opinions. It keeps every answer in one tree.",
    "asks": "An agent asks a question.",
    "words": "You answer in your own words.",
    "white": "The option that you choose turns white.",
    "next": "The next question grows from it.",
    "race": "If many agents write at the same time, one gets in.",
    "look": "The others must look again.",
    "change": "If you change your mind, the old answer stays.",
    "all": "Now you see how your decisions made the project.",
    "blood": "It is written in Blood. It is small, and it is fast.",
    "end": "Bloody Opinions.",
    # The name in Romanian: RA-ul sîm-PE-tru. The voice turns ɾ into a t sound, so the r is ɹ.
    "raul": "Made by [Raul](/ɹˈɑʊl/) [Sîmpetru](/sᵻmpˈɛtɹu/).",
}
model = load_model("mlx-community/Kokoro-82M-bf16")
for name, text in SAY.items():
    a = np.concatenate([np.array(r.audio).reshape(-1) for r in model.generate(text=text, voice="af_heart", speed=1.0, lang_code="a")])
    loud = np.flatnonzero(np.abs(a) > 0.01); a = a[max(0, loud[0] - 480): loud[-1] + 2400]
    with wave.open(f"voice/{name}.wav", "wb") as w: w.setparams((1, 2, 24000, 0, "NONE", "")); w.writeframes((a.clip(-1, 1) * 32767).astype("<i2").tobytes())
    print(name, round(len(a) / 24000, 2))
