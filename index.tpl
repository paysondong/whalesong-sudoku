<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#031722">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="description" content="Solve a Sudoku to compose a song. Play Classic, Echo and diagonal puzzles from 4×4 to 16×16, online or offline.">
<title>Whalesong Sudoku</title>
%%LINKS%%
<style>%%CSS%%</style>
</head>
<body>
<div class="art" aria-hidden="true"><div id="sparkles"></div></div>
<div id="shell">
<header>
  <div id="brand">%%TAIL%%<span>Whalesong<small>Sudoku</small></span></div>
  <nav>
    <button class="glass library" title="My songs" aria-label="My songs" data-action="library"><i data-icon="book"></i><span>My songs</span></button>
    <button class="glass" title="How to play" aria-label="How to play" data-action="help"><i data-icon="help"></i></button>
    <button class="glass" title="Sound" aria-label="Sound" data-action="sound" id="sound"><i data-icon="volume"></i></button>
    <button class="glass" title="Settings" aria-label="Settings" data-action="settings"><i data-icon="settings"></i></button>
  </nav>
</header>
<main>
 <section class="story" aria-label="Your melody">
    <div class="chapter"><b></b><span id="stage"></span><b></b></div>
    <h1 id="title"></h1>
    <button id="rule" data-action="help"></button>
    <button class="track glass" aria-label="Play melody" data-action="play">
      <span class="play" id="playIcon"></span><span id="staff"></span><span class="count" id="count"></span>
    </button>
 </section>
 <section class="game" aria-label="Game">
   <div class="status">
     <button id="mode" class="glass" data-action="choose"><i data-icon="grid"></i><span id="modeName"></span><i data-icon="chev"></i></button>
     <div class="status-end">
      <button id="zoom" data-action="zoom" title="Zoom in" aria-label="Zoom in"><i data-icon="zoom"></i></button>
      <button id="time" data-action="pause" title="Pause" aria-label="Pause"><i data-icon="clock"></i><span id="timer">00:00</span><i data-icon="pause"></i></button>
     </div>
   </div>
   <div id="frame">
     <div id="viewport"><div id="board" role="grid" aria-label="Sudoku"></div></div>
     <div id="hintLine" hidden></div>
   </div>
   <div class="actions">
     <button data-action="undo" id="undo"><i data-icon="undo"></i>Undo</button>
     <button data-action="erase" id="erase"><i data-icon="eraser"></i>Erase</button>
     <button data-action="pencil" id="pencil"><i data-icon="pencil"></i>Notes</button>
     <button data-action="hint" id="hint"><i data-icon="bulb"></i>Hint</button>
     <button data-action="new"><i data-icon="shuffle"></i>New</button>
   </div>
   <div id="keys" aria-label="Number pad"></div>
 </section>
</main>
</div>
<div id="toast" role="status" aria-live="polite" hidden></div>
<dialog id="dlg" aria-labelledby="modaltitle"><div id="sheet"></div></dialog>
<script>
const BANK=%%BANK%%;
%%JS%%
</script>
<!-- %%CREDITS%% -->
<!-- END-GAME -->
</body>
</html>
