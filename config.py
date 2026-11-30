"""
config.py
A simple configuration wrapper that dynamically fetches secrets from Streamlit secrets,
OS environment variables, or a local settings dictionary.
This allows identical code to work seamlessly on Streamlit, Flask, and in Offline environments.
"""
from __future__ import annotations
import os

# Flag to force offline mode
FORCE_OFFLINE = os.environ.get("FORCE_OFFLINE", "false").lower() == "true"

def get_secret(key: str, default: str = "") -> str:
    # 1. Try system environment variable (especially for Flask/Wasmer/Offline)
    val = os.environ.get(key)
    if val is not None:
        return val

    # 2. Try Streamlit secrets if running inside Streamlit
    try:
        import streamlit as st
        if st.secrets and key in st.secrets:
            return st.secrets[key]
    except Exception:
        pass

    return default
