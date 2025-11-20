
import os
import pymupdf
import tempfile,subprocess,base64
import cv2
async def compile_latex_to_png(latex_code: str) -> str:
    try:
        # Create a temporary directory that will be auto-deleted
        with tempfile.TemporaryDirectory() as tmpdir:
            tex_file = os.path.join(tmpdir, "diagram.tex")
            pdf_path = os.path.join(tmpdir, "diagram.pdf")
            png_path = os.path.join(tmpdir, "diagram.jpeg")

            # Write LaTeX source to temporary .tex file
            with open(tex_file, "w", encoding="utf-8") as f:
                f.write(latex_code)

            # Run pdflatex inside the temp directory
            subprocess.run(
                ["pdflatex", "-interaction=nonstopmode", tex_file],
                cwd=tmpdir,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                check=True,
                text=True
            )

            # Convert PDF to PNG using PyMuPDF
            doc = pymupdf.open(pdf_path)
            page = doc.load_page(0)
            pix = page.get_pixmap(dpi=300)
            pix.save(png_path)
            doc.close()

            # Encode PNG to base64
            img_array = cv2.imread(png_path, cv2.IMREAD_COLOR)

            return img_array

    except Exception as e:
        print(f"❌ Diagram compile error: {e}")
        return None
