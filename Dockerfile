FROM python:3.10-slim

# ------------ System dependencies ------------
RUN apt-get update && apt-get install -y \
    wget curl perl xz-utils ghostscript \
    poppler-utils \
    libgl1 \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# ------------ Install TinyTeX ------------
RUN wget -qO- "https://yihui.org/tinytex/install-bin-unix.sh" | \
    sh -s -- --admin --no-path

ENV PATH="/root/bin:${PATH}"

# Minimal TeX packages needed for TikZ, ChemFig, Circuitikz
RUN tlmgr install \
    scheme-small \
    pgf \
    xcolor \
    chemfig \
    circuitikz \
    standalone \
    siunitx \
    amsmath amssymb mathtools

RUN fmtutil-sys --all

# ------------ Python dependencies ------------
WORKDIR /app
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# ------------ Copy source code ------------
COPY . .

# ------------ Run app ------------
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
