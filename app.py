import streamlit as st
from streamlit.components.v1 import html
from pathlib import Path
import base64

st.set_page_config(page_title="For My Love 💖", page_icon="💘", layout="wide")

BASE = Path(__file__).parent

css = (BASE / "styles.css").read_text(encoding="utf-8")
js = (BASE / "animations.js").read_text(encoding="utf-8")

audio_tag = ""
music_path = BASE / "music.mp3"
if music_path.exists():
    b64 = base64.b64encode(music_path.read_bytes()).decode("utf-8")
    audio_tag = f"""
    <audio id="bgm" autoplay loop>
      <source src="data:audio/mp3;base64,{b64}" type="audio/mp3">
    </audio>
    """

book_html = f"""
<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
{css}
</style>
</head>
<body>
{audio_tag}

<!-- Cinematic Intro -->
<div id="intro" class="intro">
  <div class="intro-card">
    <div class="intro-sparkle">✨</div>
    <div class="intro-title">Loading Love…</div>
    <div class="intro-sub">For your eyes only 💖</div>
    <div class="intro-bar"><div class="intro-bar-fill"></div></div>
  </div>
</div>

<!-- Background canvases -->
<canvas id="stars"></canvas>
<canvas id="fireworks"></canvas>

<!-- Book -->
<div class="scene">
  <div class="book" id="book">

    <!-- Left "hard cover" to feel like a real book -->
    <div class="hard-left"></div>

    <!-- Page stack -->
    <section class="page p1" id="p1" aria-label="Cover page">
      <div class="page-inner">


        <h1 class="cover-title">Hey baby…</h1>
        <p class="cover-text">Touch my heart.</p>

        <div class="big-heart-wrap">
          <div class="big-heart" id="openHeart" role="button" aria-label="Open book">💘</div>
          <div class="heart-glow"></div>
        </div>

      </div>
    </section>

    <section class="page p2" id="p2" aria-label="Game page">
      <div class="page-inner">
        <h2 class="page-title">Prove it 😏</h2>
        <p class="page-sub">Catch <b>12</b> hearts before the timer ends.</p>

        <div class="game-panel" id="gamePanel">
          <div class="hud">
            <div class="hud-chip">💖 Score: <span id="score">0</span>/12</div>
            <div class="hud-chip">⏳ Time: <span id="time">18</span>s</div>
            <div class="hud-chip">🔥 Streak: <span id="streak">0</span></div>
          </div>

          <div class="game-area" id="gameArea" aria-label="Heart catching area"></div>

            <div class="game-footer">
            <div class="game-status" id="gameStatus">Ready when you are 💋</div>
            <button class="retry-btn" id="retryBtn">Try Again </button>
            </div>

        </div>

        <div class="page-nav">
          <div class="mini-note">Finish the game to unlock the next page.</div>
        </div>
      </div>
    </section>

    <section class="page p3" id="p3" aria-label="Proposal page">
      <div class="page-inner">
        <div class="proposal-card">
          <div class="proposal-top">Now… be honest 😌</div>
          <div class="proposal-title">Will you be my Valentine?</div>
          <div class="proposal-sub">No pressure… (yes there is)</div>

          <div class="btn-row">
            <button class="btn-yes" id="yesBtn">YES 💘</button>
            <button class="btn-no" id="noBtn">NO 🙄</button>
          </div>

          <div class="tease" id="tease">Try touching NO. I dare you.</div>
        </div>
      </div>
    </section>

    <section class="page p4" id="p4" aria-label="Final celebration page">
      <div class="page-inner final-inner">
        <div class="final-crown">👑</div>
        <div class="final-title">YAAAYYYY🔥</div>
        <div class="final-sub">You’re officially my Valentine.</div>
        <div class="final-kiss">Come over babe 💋</div>
        <div class="final-glow"></div>
      </div>
    </section>

    <!-- Right "hard cover" -->
    <div class="hard-right"></div>
  </div>
</div>

<script>
{js}
</script>
</body>
</html>
"""

html(book_html, height=700, scrolling=False)
