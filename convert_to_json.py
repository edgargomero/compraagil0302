import pandas as pd
import json
import os

def convert_to_json():
    # Define file paths
    health_mind_csv = 'tenders_health_mind.csv'
    tourism_csv = 'tenders_tourism.csv'
    output_json = 'tenders.json'

    all_tenders = []

    # Process Health Mind Tenders
    if os.path.exists(health_mind_csv):
        try:
            df_health = pd.read_csv(health_mind_csv, sep=';', quotechar='"', on_bad_lines='skip', encoding='latin1')
            # Add category
            df_health['Category'] = 'Health Mind'
            # Convert to list of dicts
            tenders = df_health.to_dict(orient='records')
            all_tenders.extend(tenders)
            print(f"Loaded {len(tenders)} Health Mind tenders.")
        except Exception as e:
            print(f"Error loading {health_mind_csv}: {e}")
    else:
        print(f"Warning: {health_mind_csv} not found.")

    # Process Tourism Tenders
    if os.path.exists(tourism_csv):
        try:
            df_tourism = pd.read_csv(tourism_csv, sep=';', quotechar='"', on_bad_lines='skip', encoding='latin1')
            # Add category
            df_tourism['Category'] = 'Tourism'
            # Convert to list of dicts
            tenders = df_tourism.to_dict(orient='records')
            all_tenders.extend(tenders)
            print(f"Loaded {len(tenders)} Tourism tenders.")
        except Exception as e:
            print(f"Error loading {tourism_csv}: {e}")
    else:
        print(f"Warning: {tourism_csv} not found.")

    # Save to JSON
    try:
        # Clean data (handle NaN values which are not valid JSON)
        # Convert NaN to None (null in JSON) or empty string
        cleaned_tenders = [{k: (v if pd.notna(v) else "") for k, v in t.items()} for t in all_tenders]
        
        with open(output_json, 'w', encoding='utf-8') as f:
            json.dump(cleaned_tenders, f, ensure_ascii=False, indent=2)
        print(f"Successfully converted {len(cleaned_tenders)} tenders to {output_json}")
    except Exception as e:
        print(f"Error saving JSON: {e}")

if __name__ == "__main__":
    convert_to_json()
