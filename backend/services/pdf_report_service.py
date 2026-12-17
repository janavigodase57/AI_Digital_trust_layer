import re
import textwrap
from datetime import datetime
from typing import List, Dict, Any


def _to_pdf_ascii(text: str) -> str:
    """Normalize text to WinAnsi/ASCII-safe characters for standard PDF Type1 fonts."""
    if text is None:
        return ""
    s = str(text)
    replacements = {
        "\u2014": "--",
        "\u2013": "-",
        "\u2022": "-",
        "\u2713": "[OK]",
        "\u26a0": "[!]",
        "\u2192": "->",
        "\u2265": ">=",
        "\u2264": "<=",
        "\u201c": '"',
        "\u201d": '"',
        "\u2018": "'",
        "\u2019": "'",
        "\r": " ",
        "\n": " "
    }
    for src, dst in replacements.items():
        s = s.replace(src, dst)
    s = s.encode("ascii", errors="replace").decode("ascii")
    return s


def sanitize_target_for_report(raw_input: str, analysis_type: str) -> str:
    """
    Prevent leaking passwords, OTPs, bearer tokens, or long confidential email bodies in exported PDFs.
    """
    if not raw_input:
        return "[Not provided]"
    s = str(raw_input).strip()
    # Mask query string secrets or inline auth values
    s = re.sub(
        r"((?:password|passwd|pwd|token|access_token|otp|pin|secret|auth|session|key)=)[^&\s]+",
        r"\1[REDACTED]",
        s,
        flags=re.IGNORECASE
    )
    s = re.sub(r"(Bearer\s+)[A-Za-z0-9\-_\.]+", r"\1[REDACTED]", s, flags=re.IGNORECASE)
    if analysis_type.lower() == "email" and len(s) > 120:
        s = s[:120] + "... [Content truncated for confidentiality]"
    elif len(s) > 220:
        s = s[:220] + "..."
    return _to_pdf_ascii(s)


def _escape_pdf_str(text: str) -> str:
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


class SimpleVectorPDF:
    """Lightweight, zero-dependency PDF 1.4 generator with clean multi-page pagination."""

    PAGE_W = 612
    PAGE_H = 792
    MARGIN_X = 46
    CONTENT_W = 520

    def __init__(self):
        self.pages: List[List[str]] = []
        self.current_ops: List[str] = []
        self.y = 740

    def new_page(self):
        if self.current_ops:
            self.pages.append(self.current_ops)
        self.current_ops = []
        self.y = 748

    def ensure_space(self, needed_height: float):
        if self.y - needed_height < 58:
            self.new_page()

    def draw_rect(self, x: float, y: float, w: float, h: float, fill_rgb=(0.06, 0.09, 0.16), stroke_rgb=None):
        r, g, b = fill_rgb
        self.current_ops.append(f"q {r:.3f} {g:.3f} {b:.3f} rg")
        if stroke_rgb:
            sr, sg, sb = stroke_rgb
            self.current_ops.append(f"{sr:.3f} {sg:.3f} {sb:.3f} RG 1 w {x:.1f} {y:.1f} {w:.1f} {h:.1f} re B Q")
        else:
            self.current_ops.append(f"{x:.1f} {y:.1f} {w:.1f} {h:.1f} re f Q")

    def draw_text(self, x: float, y: float, text: str, font="F1", size=10, rgb=(0.12, 0.16, 0.23)):
        r, g, b = rgb
        escaped = _escape_pdf_str(_to_pdf_ascii(text))
        self.current_ops.append(f"BT /{font} {size} Tf {r:.3f} {g:.3f} {b:.3f} rg {x:.1f} {y:.1f} Td ({escaped}) Tj ET")

    def draw_section_heading(self, title: str):
        self.ensure_space(32)
        self.y -= 8
        self.draw_rect(self.MARGIN_X, self.y - 4, self.CONTENT_W, 20, fill_rgb=(0.91, 0.96, 0.99))
        self.draw_rect(self.MARGIN_X, self.y - 4, 4, 20, fill_rgb=(0.0, 0.58, 0.72))
        self.draw_text(self.MARGIN_X + 12, self.y + 2, title.upper(), font="F2", size=10, rgb=(0.05, 0.14, 0.25))
        self.y -= 22

    def draw_wrapped_paragraph(self, text: str, font="F1", size=9.5, rgb=(0.15, 0.2, 0.28), width_chars=88, indent=0):
        lines = textwrap.wrap(_to_pdf_ascii(text), width=width_chars) or [""]
        for line in lines:
            self.ensure_space(15)
            self.draw_text(self.MARGIN_X + indent, self.y, line, font=font, size=size, rgb=rgb)
            self.y -= 13.5

    def build_bytes(self) -> bytes:
        if self.current_ops:
            self.pages.append(self.current_ops)
        if not self.pages:
            self.pages = [[]]

        # Objects:
        # 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Courier
        # Then per page i: page_obj = 6 + 2*i, content_obj = 7 + 2*i
        objects: List[bytes] = []

        def add_obj(body: bytes) -> int:
            objects.append(body)
            return len(objects)

        page_ids = []
        # Reserve placeholders 1..5
        for _ in range(5):
            objects.append(b"")

        for idx, ops in enumerate(self.pages):
            stream_data = "\n".join(ops).encode("latin-1", errors="replace")
            content_id = add_obj(
                f"<< /Length {len(stream_data)} >>\nstream\n".encode("ascii")
                + stream_data
                + b"\nendstream"
            )
            page_id = add_obj(
                (
                    f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {self.PAGE_W} {self.PAGE_H}] "
                    f"/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> "
                    f"/Contents {content_id} 0 R >>"
                ).encode("ascii")
            )
            page_ids.append(page_id)

        kids_str = " ".join(f"{pid} 0 R" for pid in page_ids)
        objects[0] = b"<< /Type /Catalog /Pages 2 0 R >>"
        objects[1] = f"<< /Type /Pages /Kids [{kids_str}] /Count {len(page_ids)} >>".encode("ascii")
        objects[2] = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
        objects[3] = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"
        objects[4] = b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>"

        pdf_parts = [b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"]
        offsets = [0]
        for i, obj_body in enumerate(objects, start=1):
            offsets.append(sum(len(p) for p in pdf_parts))
            pdf_parts.append(f"{i} 0 obj\n".encode("ascii") + obj_body + b"\nendobj\n")

        xref_offset = sum(len(p) for p in pdf_parts)
        xref_lines = [f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n".encode("ascii")]
        for off in offsets[1:]:
            xref_lines.append(f"{off:010d} 00000 n \n".encode("ascii"))

        trailer = (
            f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
            f"startxref\n{xref_offset}\n%%EOF\n"
        ).encode("ascii")

        return b"".join(pdf_parts + xref_lines + [trailer])


def generate_security_report_pdf(report_data: Dict[str, Any]) -> bytes:
    """Build a polished executive PDF security report from an existing analysis record."""
    pdf = SimpleVectorPDF()
    pdf.new_page()

    analysis_type = str(report_data.get("type", "url")).upper()
    risk_score = int(report_data.get("risk_score", 0))
    trust_score = int(report_data.get("trust_score", max(0, 100 - risk_score)))
    risk_level = str(report_data.get("risk_level", "Unknown"))
    verdict = str(report_data.get("result", "Assessment Completed"))
    recommendation = str(report_data.get("recommendation", "Follow standard verification guidance."))
    created_at = report_data.get("created_at") or datetime.utcnow().isoformat()
    if isinstance(created_at, datetime):
        created_str = created_at.strftime("%Y-%m-%d %H:%M:%S UTC")
    else:
        created_str = str(created_at)[:19].replace("T", " ")

    sanitized_target = sanitize_target_for_report(report_data.get("input_value", ""), analysis_type)
    factors = report_data.get("reasons") or report_data.get("evidence") or []
    indicators = report_data.get("indicators") or []

    # Top Dark Cyber Header Banner
    pdf.draw_rect(36, 706, 540, 62, fill_rgb=(0.04, 0.07, 0.14))
    pdf.draw_rect(36, 704, 540, 3, fill_rgb=(0.0, 0.85, 0.95))
    pdf.draw_text(52, 744, "AI DIGITAL TRUST LAYER", font="F2", size=16, rgb=(0.0, 0.94, 1.0))
    pdf.draw_text(52, 725, "EXECUTIVE SECURITY & PHISHING ASSESSMENT REPORT", font="F2", size=9.5, rgb=(0.85, 0.9, 0.96))
    pdf.draw_text(400, 725, f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}", font="F1", size=8.5, rgb=(0.65, 0.74, 0.84))

    pdf.y = 678

    # Summary Metrics Box
    if risk_score >= 60:
        badge_rgb = (0.86, 0.15, 0.2)
    elif risk_score >= 30:
        badge_rgb = (0.85, 0.55, 0.05)
    else:
        badge_rgb = (0.06, 0.65, 0.45)

    pdf.draw_rect(46, 612, 520, 66, fill_rgb=(0.96, 0.97, 0.99), stroke_rgb=(0.82, 0.86, 0.91))
    pdf.draw_text(60, 658, f"INSPECTION TYPE: {analysis_type}", font="F2", size=9.5, rgb=(0.25, 0.32, 0.42))
    pdf.draw_text(260, 658, f"ANALYSIS TIMESTAMP: {created_str}", font="F1", size=9, rgb=(0.3, 0.36, 0.45))
    pdf.draw_text(60, 638, f"RISK CLASSIFICATION: {risk_level}", font="F2", size=12, rgb=badge_rgb)
    pdf.draw_text(320, 638, f"RISK SCORE: {risk_score}/100  |  TRUST: {trust_score}/100", font="F2", size=10.5, rgb=(0.12, 0.16, 0.23))
    pdf.draw_text(60, 620, f"ASSESSMENT VERDICT: {verdict}", font="F2", size=10, rgb=(0.12, 0.16, 0.23))
    pdf.y = 592

    # Sanitized Target Section
    pdf.draw_section_heading("1. Verified Target (Sensitive Parameters Masked)")
    pdf.draw_wrapped_paragraph(sanitized_target, font="F3", size=9, rgb=(0.1, 0.18, 0.3), width_chars=82, indent=6)

    # Recommendations Section
    pdf.draw_section_heading("2. Actionable Security Recommendation")
    pdf.draw_wrapped_paragraph(recommendation, font="F1", size=9.8, rgb=(0.12, 0.18, 0.25), width_chars=88, indent=6)

    # Explainable Risk Factors
    pdf.draw_section_heading(f"3. Detected Suspicious Indicators & Risk Factors ({len(factors)})")
    if not factors:
        pdf.draw_wrapped_paragraph(
            "No suspicious heuristic risk factors were triggered during this deterministic scan.",
            font="F1", size=9.5, rgb=(0.06, 0.55, 0.35), indent=6
        )
    else:
        for idx, f in enumerate(factors, start=1):
            factor_name = f.get("factor", "Indicator") if isinstance(f, dict) else str(f)
            impact = f.get("impact", "Medium") if isinstance(f, dict) else "Info"
            contrib = f.get("score_contribution", 0) if isinstance(f, dict) else 0
            expl = f.get("explanation", "") if isinstance(f, dict) else ""
            pdf.ensure_space(34)
            pdf.draw_wrapped_paragraph(
                f"{idx}. {factor_name} [Impact: {impact} | +{contrib} pts]",
                font="F2", size=9.5, rgb=(0.15, 0.18, 0.25), width_chars=86, indent=6
            )
            if expl:
                pdf.draw_wrapped_paragraph(expl, font="F1", size=9, rgb=(0.3, 0.36, 0.45), width_chars=84, indent=16)

    # Structural Security Indicators Table
    if indicators:
        pdf.draw_section_heading(f"4. Security Checklist Indicators ({len(indicators)})")
        for ind in indicators:
            name = ind.get("name", "Check") if isinstance(ind, dict) else str(ind)
            status = str(ind.get("status", "info")).upper() if isinstance(ind, dict) else "INFO"
            details = ind.get("details", "") if isinstance(ind, dict) else ""
            status_rgb = (0.78, 0.14, 0.18) if status == "DANGER" else (0.78, 0.5, 0.04) if status == "WARNING" else (0.05, 0.55, 0.38)
            pdf.ensure_space(20)
            pdf.draw_wrapped_paragraph(f"[{status}] {name}: {details}", font="F1", size=9, rgb=status_rgb, width_chars=88, indent=6)

    # Mandatory Safety & Accuracy Disclaimer Footer
    pdf.ensure_space(48)
    pdf.y -= 10
    pdf.draw_rect(pdf.MARGIN_X, pdf.y - 26, pdf.CONTENT_W, 38, fill_rgb=(0.98, 0.96, 0.91), stroke_rgb=(0.88, 0.72, 0.35))
    pdf.draw_text(
        pdf.MARGIN_X + 10, pdf.y - 2,
        "DISCLAIMER: Deterministic heuristic risk assessment based on observable indicators.",
        font="F2", size=8.2, rgb=(0.48, 0.32, 0.05)
    )
    pdf.draw_text(
        pdf.MARGIN_X + 10, pdf.y - 16,
        "No security scanner guarantees 100% safety. Confidential tokens/passwords are redacted automatically.",
        font="F1", size=8.0, rgb=(0.45, 0.34, 0.12)
    )

    return pdf.build_bytes()
