var log = document.getElementById("log");
var input = document.getElementById("cmd");
var chips = document.getElementById("chips");
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// giving more kind of terminal experice, where history can be access by up button
var cmdHistory = [];
var hpos = -1;

// print one line into the log. cls is an optional extra class.
function print(text, cls) {
  var el = document.createElement("div");
  el.className = `line${cls ? ` ${cls}` : ""}`;
  el.textContent = text == null ? "" : text;
  log.appendChild(el);
  return el;
}
function blank() {
  print("", "gap");
}

function echo(cmd) {
  var el = document.createElement("div");
  el.className = "line";
  el.innerHTML =
    '<span class="muted">vipin@iitb:~$</span> ' + '<span class="cmd"></span>';
  el.querySelector(".cmd").textContent = cmd;
  log.appendChild(el);
}

function goto(id) {
  var node = document.getElementById(id);
  if (!node) return;
  node.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
  if (!reduced) {
    var head = node.querySelector(".fname") || node;
    head.classList.remove("flash");
    void head.offsetWidth; // restart the animation
    head.classList.add("flash");
  }
}

var commands = {
  help: function () {
    return [
      ["available commands:"],
      ["  about        who I am"],
      ["  experience   the short timeline"],
      ["  skills       what I mess with"],
      ["  hobbies      what I do when the laptop is shut"],
      ["  contact      how to reach me"],
      ["  ls           list the sections"],
      ["  clear        wipe the screen"],
      ["", "gap"],
      ["for fun:  neofetch   sudo hire vipin   coffee   vim", "muted"],
    ];
  },
  ls: function () {
    return [["about.md   career.log   skills/   ~/life/   contact.txt"]];
  },
  whoami: function () {
    return [["vipin"], ["run `about` for the longer version.", "muted"]];
  },
  about: function () {
    goto("about");
    return [["opening about.md ...", "muted"]];
  },
  experience: function () {
    goto("experience");
    return [["tail -f career.log ...", "muted"]];
  },
  skills: function () {
    goto("skills");
    return [["listing skills/ ...", "muted"]];
  },
  hobbies: function () {
    goto("hobbies");
    return [["cd ~/life/ ...", "muted"]];
  },
  contact: function () {
    goto("contact");
    return [["here you go ...", "muted"]];
  },

  neofetch: function () {
    return [
      ["      __        vipin@iitb", "pre cmd"],
      ["     /  \\       -----------", "pre cmd"],
      ["    /    \\      OS: Arch Linux (btw)", "pre"],
      ["   / /\\ /\\ \\    Host: IIT Bombay / MTech CSE", "pre"],
      ["  / /  V  \\ \\   Focus: systems + network security", "pre"],
      [" /_/       \\_\\  Uptime: 3 yrs SWE, still counting", "pre"],
      ["                Prev: IIT BHU, Varanasi '23", "pre"],
      ["                Side quests: automation, cloud-native", "pre"],
      ["                Now playing: something, always", "pre"],
      ["                CPU: coffee-powered", "pre"],
    ];
  },
  coffee: function () {
    return [
      ["brewing ....."],
      ["HTTP 418: I'm a teapot. Cannot brew coffee.", "err"],
    ];
  },
  vim: function () {
    return [
      ["you opened vim."],
      ["to escape: press Esc, then type  :q!  and hit Enter."],
      ["godspeed.", "muted"],
    ];
  },
  exit: function () {
    return [
      ["there is no exit. this is one page.", "err"],
      ["(close the tab if you're really committed.)", "muted"],
    ];
  },
  arch: function () {
    return [["btw."]];
  },

  clear: function () {
    log.innerHTML = "";
    return null;
  },
};

function run(raw) {
  var cmd = raw.trim();
  if (cmd === "") return;

  cmdHistory.push(cmd);
  hpos = cmdHistory.length;
  echo(cmd);

  var lower = cmd.toLowerCase();

  if (lower === "sudo" || lower.indexOf("sudo ") === 0) {
    if (/\bhire\b/.test(lower)) {
      print("[sudo] password for recruiter: ********", "muted");
      print("access granted.", "ok");
      print(
        "resume attached in spirit. reach me in the contact section below.",
      );
      goto("contact");
    } else {
      print(
        "vipin is not in the sudoers file. this incident will be reported.",
        "err",
      );
    }
    blank();
    scrollLog();
    return;
  }
  if (lower === "hire" || lower === "hire vipin") {
    print(
      "Permission denied: no sudo, no hire. try:  sudo hire vipin",
      "muted",
    );
    blank();
    scrollLog();
    return;
  }
  if (lower === "rm -rf /" || lower === "rm -rf /*") {
    print("rm: it is dangerous to operate recursively on '/'", "err");
    print("rm: use --no-preserve-root to override this failsafe", "err");
    print("nice try though.", "muted");
    blank();
    scrollLog();
    return;
  }

  var fn = commands[lower];
  if (!fn) {
    print(cmd.split(" ")[0] + ": command not found. type `help`.", "err");
    blank();
    scrollLog();
    return;
  }

  var out = fn();
  if (out) {
    out.forEach(function (pair) {
      print(pair[0], pair[1]);
    });
    blank();
  }
  scrollLog();
}

function scrollLog() {
  var screen = log.parentElement;
  screen.scrollTop = screen.scrollHeight;
}

// ---- events ----
input.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    var v = input.value;
    input.value = "";
    run(v);
  } else if (e.key === "ArrowUp") {
    if (cmdHistory.length && hpos > 0) {
      hpos--;
      input.value = cmdHistory[hpos];
    }
    e.preventDefault();
  } else if (e.key === "ArrowDown") {
    if (hpos < cmdHistory.length - 1) {
      hpos++;
      input.value = cmdHistory[hpos];
    } else {
      hpos = cmdHistory.length;
      input.value = "";
    }
    e.preventDefault();
  }
});

chips.addEventListener("click", function (e) {
  var btn = e.target.closest(".chip");
  if (!btn) return;
  run(btn.getAttribute("data-cmd"));
  // preventScroll: so that it does not jumps back to focused input immediately after
  // scrolling to  a particular section
  input.focus({ preventScroll: true });
});

document.getElementById("terminal").addEventListener("click", function (e) {
  if (e.target.closest(".chip")) return;
  if (window.getSelection().toString()) return;
  input.focus({ preventScroll: true });
});

// ---- boot sequence ----
var boot = [
  ["booting vipin.dev ...", "muted"],
  ["[  ok  ] mounted /home/vipin", "ok"],
  ["[  ok  ] loaded personality module", "ok"],
  ["[  ok  ] framework dependencies: 0 found, nice", "ok"],
  ["type `help`, or just click a command below.", ""],
];

function bootUp() {
  if (reduced) {
    boot.forEach(function (p) {
      print(p[0], p[1]);
    });
    blank();
    return;
  }
  var i = 0;
  (function next() {
    if (i >= boot.length) {
      blank();
      return;
    }
    print(boot[i][0], boot[i][1]);
    i++;
    setTimeout(next, 260);
  })();
}

bootUp();
// focus on desktop; on touch, don't want the keyboard popping up on load
// found solution here: https://stackoverflow.com/questions/63076960/detecting-touch-devices-and-detecting-can-hover-with-javascript-in-2020
if (!matchMedia("(pointer: coarse)").matches) input.focus();
