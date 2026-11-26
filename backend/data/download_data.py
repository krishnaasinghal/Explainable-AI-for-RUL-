"""
Download the NASA C-MAPSS Turbofan Engine Degradation Simulation Dataset.

Downloads from NASA's Prognostics Data Repository and extracts into backend/data/.
"""
import os
import sys
import zipfile
import urllib.request
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent

# NASA C-MAPSS dataset URL (Prognostics Data Repository)
DATASET_URL = "https://data.nasa.gov/docs/legacy/CMAPSSData.zip"
ZIP_FILENAME = "CMAPSSData.zip"

EXPECTED_FILES = [
    "train_FD001.txt", "train_FD002.txt", "train_FD003.txt", "train_FD004.txt",
    "test_FD001.txt", "test_FD002.txt", "test_FD003.txt", "test_FD004.txt",
    "RUL_FD001.txt", "RUL_FD002.txt", "RUL_FD003.txt", "RUL_FD004.txt",
]


def check_existing():
    """Check if dataset files already exist."""
    return all((DATA_DIR / f).exists() for f in EXPECTED_FILES)


def download_dataset():
    """Download and extract the C-MAPSS dataset."""
    if check_existing():
        print("[OK] Dataset files already present. Skipping download.")
        return True

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DATA_DIR / ZIP_FILENAME

    print(f"Downloading C-MAPSS dataset from NASA...")
    print(f"URL: {DATASET_URL}")

    try:
        urllib.request.urlretrieve(DATASET_URL, zip_path)
        print(f"[OK] Downloaded to {zip_path}")
    except Exception as e:
        print(f"[FAIL] Download failed: {e}")
        print("\nPlease download the dataset manually:")
        print(f"  1. Go to: https://data.nasa.gov/Aerospace/CMAPSS-Jet-Engine-Simulated-Data/ff5v-kuh6")
        print(f"  2. Download the ZIP file")
        print(f"  3. Extract contents to: {DATA_DIR}")
        return False

    # Extract
    print("Extracting dataset...")
    try:
        with zipfile.ZipFile(zip_path, "r") as zf:
            zf.extractall(DATA_DIR)
        print(f"[OK] Extracted to {DATA_DIR}")
    except zipfile.BadZipFile:
        print(f"[FAIL] Downloaded file is not a valid ZIP archive.")
        zip_path.unlink(missing_ok=True)
        return False

    # Clean up zip
    zip_path.unlink(missing_ok=True)

    # Check if files are in a subdirectory
    if not check_existing():
        # Sometimes the zip contains a subdirectory
        for subdir in DATA_DIR.iterdir():
            if subdir.is_dir():
                for f in subdir.iterdir():
                    target = DATA_DIR / f.name
                    if not target.exists():
                        f.rename(target)
                # Remove empty subdir
                try:
                    subdir.rmdir()
                except OSError:
                    pass

    if check_existing():
        print("[OK] All dataset files verified.")
        return True
    else:
        missing = [f for f in EXPECTED_FILES if not (DATA_DIR / f).exists()]
        print(f"[FAIL] Missing files: {missing}")
        print(f"\nFiles in {DATA_DIR}:")
        for f in sorted(DATA_DIR.iterdir()):
            print(f"  {f.name}")
        return False


if __name__ == "__main__":
    success = download_dataset()
    sys.exit(0 if success else 1)
