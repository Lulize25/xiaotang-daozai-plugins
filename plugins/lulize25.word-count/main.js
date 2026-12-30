// 岛仔插件：文本字数统计（移植自本地 Python 字数统计工具）
// 统计规则与原脚本一致：
//   汉字 = [\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]
//   英文单词 = [a-zA-Z0-9]+(?:[-'][a-zA-Z0-9]+)*
//   总字数 = 汉字数 + 英文单词数
// 每次入口从头计算，不保存任何私有数据。
var HANZI_RE = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g;
var WORD_RE = /[a-zA-Z0-9]+(?:[-'][a-zA-Z0-9]+)*/g;
var MAX_CHARS = 1000;

function clip(text, limit) {
    var s = text === null || text === undefined ? "" : String(text);
    return s.length > limit ? s.slice(0, limit) : s;
}

function countText(text) {
    var hanzi = (text.match(HANZI_RE) || []).length;
    var words = (text.match(WORD_RE) || []).length;
    return { hanzi: hanzi, words: words, total: hanzi + words };
}

function buildOutput(input, text, checked) {
    var title = "文本字数统计";
    var counts = checked ? countText(text) : { hanzi: 0, words: 0, total: 0 };

    var nodes = [
        { text: title, at: [16, 24], size: 14, weight: 700, fill: "$text", max_width: 355 }
    ];
    if (checked) {
        var cols = [
            { x: 16, label: "汉字", value: counts.hanzi },
            { x: 145, label: "英文单词", value: counts.words },
            { x: 274, label: "总字数", value: counts.total }
        ];
        for (var i = 0; i < cols.length; i++) {
            nodes.push({ text: String(cols[i].value), at: [cols[i].x, 62], size: 24, weight: 700, fill: "$accent" });
            nodes.push({ text: cols[i].label, at: [cols[i].x, 82], size: 11, fill: "$muted" });
        }
    } else {
        nodes.push({ text: "粘贴文本后点「开始检测」，或按 Ctrl+Enter", at: [16, 58], size: 12, fill: "$muted" });
        nodes.push({ text: "汉字 / 英文单词 / 总字数", at: [16, 82], size: 11, fill: "$dim" });
    }

    var status = {
        state: checked ? "succeeded" : "idle",
        label: title,
        fields: [
            {
                key: "text",
                label: "粘贴文本",
                value: clip(text, MAX_CHARS),
                max: MAX_CHARS,
                multiline: true
            }
        ],
        actions: [
            { id: "analyze", label: "开始检测" },
            { id: "clear", label: "清空" }
        ]
    };

    var pinned = {
        text: clip(title, 12),
        value: checked
            ? ("汉" + counts.hanzi + " 英" + counts.words + " 总" + counts.total)
            : "点此粘贴统计",
        icon: "chart"
    };
    if (input.supports_pinned_primary === true) {
        pinned.primary = { view: "counter" };
    }

    return {
        status: status,
        canvas: { height: 92, nodes: nodes },
        pinned: pinned
    };
}

function refresh(input) {
    return buildOutput(input || {}, "", false);
}

function action(input) {
    var act = input && input.action ? input.action : {};
    var form = act.form ? act.form : {};
    if (act.id === "clear") {
        return buildOutput(input || {}, "", false);
    }
    if (act.id === "analyze") {
        var raw = typeof form.text === "string" ? form.text : "";
        return buildOutput(input || {}, clip(raw, MAX_CHARS), true);
    }
    return buildOutput(input || {}, "", false);
}
