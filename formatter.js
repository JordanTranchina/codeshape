// codeshape formatter: turns prose into "code-shaped" lines.
// Pure functions, no DOM, so they are easy to test.
(function (root) {
  const CONNECTORS = /^(and|but|or|so|because|although|though|while|which|who|whom|whose|that|if|when|where|after|before|unless|until|since|including|according|then|yet)\b/i;
  const NEGATIONS = /\b(not|never|no|none|nothing|nobody|neither|nor|without|\w+n't)\b/i;

  function sentences(text) {
    return text.replace(/\s+/g, " ").trim()
      .split(/(?<=[.!?]["”’)]?)\s+(?=["“(]?[A-Z0-9])/)
      .filter(Boolean);
  }

  // Split a sentence into clauses at punctuation and before connector words.
  function clauses(sentence) {
    const parts = sentence.split(/(?<=[,;:—–])\s+|\s+(?=[—–]\s)/);
    const out = [];
    for (const part of parts) {
      const words = part.split(" ");
      let cur = [];
      words.forEach((w, i) => {
        if (i > 0 && cur.length >= 3 && words.length - i >= 3 && CONNECTORS.test(w)) { out.push(cur.join(" ")); cur = []; }
        cur.push(w);
      });
      if (cur.length) out.push(cur.join(" "));
    }
    return out;
  }

  // Returns paragraphs -> lines of { indent, text }.
  function format(text) {
    return text.split(/\n\s*\n/).map((para) =>
      sentences(para).flatMap((s) => clauses(s).map((c, i) => ({
        indent: i === 0 ? 0 : (CONNECTORS.test(c) ? 1 : 1),
        text: c
      })))
    ).filter((p) => p.length);
  }

  // Token classes: k connector, x negation, n number, p name, q quote, pu punctuation.
  function tokens(line, isFirst) {
    return line.split(/(\s+|[“"][^”"]*[”"]|[,.;:!?—–])/).filter(Boolean).map((t, i) => {
      if (/^\s+$/.test(t)) return { t, c: "" };
      if (/^[“"].*[”"]$/.test(t)) return { t, c: "q" };
      if (/^[,.;:!?—–]$/.test(t)) return { t, c: "pu" };
      if (i === 0 && CONNECTORS.test(t)) return { t, c: "k" };
      if (NEGATIONS.test(t)) return { t, c: "x" };
      if (/^\d[\d,.%]*$|^(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion)$/i.test(t)) return { t, c: "n" };
      if (/^[A-Z][\w’'-]*$/.test(t) && !(isFirst && i === 0)) return { t, c: "p" };
      return { t, c: "" };
    });
  }

  const api = { format, tokens, sentences, clauses };
  if (typeof module !== "undefined") module.exports = api; else root.codeshape = api;
})(this);
