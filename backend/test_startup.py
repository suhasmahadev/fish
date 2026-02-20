import sys
sys.path.append('.')
try:
    from main import app
    print("FastAPI app imported successfully!")
except Exception as e:
    import traceback
    traceback.print_exc()
    sys.exit(1)
