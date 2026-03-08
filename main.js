// TODO Tracker — Scan project for TODO/FIXME/HACK/NOTE comments
// Primary capability: Sidebar Panel

var TAGS = ["FIXME", "HACK", "TODO", "NOTE"];
var panelId = "todo.panel";

function scanTodos() {
  var root = nexion.fs.cwd();
  if (!root) return null;

  var result = nexion.process.spawn("grep", [
    "-rn",
    "--include=*.swift", "--include=*.js", "--include=*.ts", "--include=*.tsx",
    "--include=*.py", "--include=*.rb", "--include=*.go", "--include=*.rs",
    "--include=*.java", "--include=*.kt", "--include=*.c", "--include=*.cpp",
    "--include=*.h", "--include=*.m", "--include=*.mm", "--include=*.sh",
    "--include=*.css", "--include=*.scss", "--include=*.html",
    "-E", "(TODO|FIXME|HACK|NOTE)[:\\s]",
    "."
  ], { cwd: root });

  if (result.exitCode > 1) return null;

  var grouped = {};
  TAGS.forEach(function (tag) { grouped[tag] = []; });

  var lines = result.stdout.trim().split("\n").filter(function (l) { return l.length > 0; });

  lines.forEach(function (line) {
    // Format: ./path/file.ext:123: ... TODO: message
    var colonIdx = line.indexOf(":", 2);
    if (colonIdx === -1) return;
    var lineNumEnd = line.indexOf(":", colonIdx + 1);
    if (lineNumEnd === -1) return;

    var file = line.substring(0, colonIdx).replace(/^\.\//, "");
    var lineNum = line.substring(colonIdx + 1, lineNumEnd);
    var content = line.substring(lineNumEnd + 1).trim();

    for (var i = 0; i < TAGS.length; i++) {
      if (content.indexOf(TAGS[i]) !== -1) {
        grouped[TAGS[i]].push({
          file: file,
          line: lineNum,
          text: content
        });
        break;
      }
    }
  });

  return grouped;
}

function formatPanel(grouped) {
  var sections = [];
  var total = 0;

  TAGS.forEach(function (tag) {
    var items = grouped[tag];
    if (items.length === 0) return;
    total += items.length;

    var icon = tag === "FIXME" ? "❗" : (tag === "HACK" ? "⚠️" : (tag === "TODO" ? "✏️" : "💡"));
    sections.push(icon + " " + tag + " (" + items.length + ")");
    sections.push("=".repeat(20));

    items.forEach(function (item) {
      sections.push("  " + item.file + ":" + item.line);
      // Truncate long lines
      var text = item.text;
      if (text.length > 80) text = text.substring(0, 77) + "...";
      sections.push("    **" + text+ "**");
      sections.push("-".repeat(20));
    });

    sections.push("");
  });

  if (total === 0) {
    return "No TODO/FIXME/HACK/NOTE comments found.\n\nGreat job keeping the codebase clean!";
  }

  return "Total: " + total + " items\n\n" + sections.join("\n");
}

function refresh() {
  var grouped = scanTodos();
  if (!grouped) {
    nexion.ui.updateSidebarPanel(panelId, "No project open or scan failed.");
    return;
  }
  nexion.ui.updateSidebarPanel(panelId, formatPanel(grouped));
}

function activate() {
  nexion.ui.registerSidebarPanel({
    id: panelId,
    title: "TODOs",
    icon: "checklist"
  });

  nexion.commands.register("todo.refresh", function () {
    refresh();
    nexion.notifications.showInfo("TODO scan refreshed.");
  });

  nexion.commands.register("todo.summary", function () {
    var grouped = scanTodos();
    if (!grouped) {
      nexion.notifications.showWarning("No project open.");
      return;
    }
    var counts = TAGS.map(function (tag) {
      return "**" + tag + ":** " + grouped[tag].length;
    }).join(" · ");
    nexion.notifications.showInfo(counts);
  });

  nexion.workspace.onDidOpen(function () {
    refresh();
  });

  // Initial scan if project already open
  if (nexion.fs.cwd()) {
    refresh();
  }
}

function deactivate() {
  nexion.ui.removeStatusItem(panelId);
}
