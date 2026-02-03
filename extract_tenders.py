import pandas as pd
import os

# Configuration
input_files = ['COT1_2026-01.csv', 'COT2_2026-01.csv']
output_health_mind = 'tenders_health_mind.csv'
output_tourism = 'tenders_tourism.csv'
chunk_size = 10000

# Keywords for extraction (normalized to lowercase)
keywords_health_mind = [
    'salud mental', 'psiquiatr', 'psicolog', 'terapia', 
    'bienestar', 'rehabilitacion', 'adiccion'
]
keywords_tourism = [
    'turismo', 'viaje', 'hotel', 'alojamiento', 
    'tour', 'transporte', 'pasaje'
]

# Columns to search
search_columns = [
    'NombreCotizacion', 'DescripcionCotizacion', 
    'ProductoCotizado', 'DetalleCotizacion'
]

def check_keywords(text, keywords):
    if pd.isna(text):
        return False
    text = str(text).lower()
    return any(keyword in text for keyword in keywords)

def process_files():
    # Initialize output files with headers
    first_chunk = True
    
    # We will write to files in append mode, but first we need to clear them if they exist or just write headers
    # actually pandas to_csv with mode='a' header=False (after first chunk) is best.
    
    # Track if we have written headers yet for each file
    health_mind_header_written = False
    tourism_header_written = False

    for file_path in input_files:
        print(f"Processing {file_path}...")
        try:
            # Using iterator=True to return TextFileReader object for chunk processing
            # Using quotechar='"' and sep=';' based on file inspection
            # encoding='latin1' is common for these types of older/excel generated CSVs in Spanish regions, 
            # trying 'utf-8' first but falling back might be needed. The prompt didn't specify, but let's try default (utf-8) first or maybe latin1 is safer for Spanish chars if utf-8 fails.
            # actually let's try to interpret with default first.
            
            # Note: The user inspection showed headers with double quotes and semicolons.
            
            for chunk in pd.read_csv(file_path, sep=';', quotechar='"', chunksize=chunk_size, encoding='latin1', on_bad_lines='skip'):
                
                # Filter for Health Mind
                mask_health = pd.Series([False] * len(chunk))
                for col in search_columns:
                    if col in chunk.columns:
                        mask_health |= chunk[col].apply(lambda x: check_keywords(x, keywords_health_mind))
                
                df_health = chunk[mask_health]
                if not df_health.empty:
                    mode = 'w' if not health_mind_header_written else 'a'
                    header = not health_mind_header_written
                    df_health.to_csv(output_health_mind, mode=mode, header=header, index=False, sep=';', quotechar='"')
                    health_mind_header_written = True

                # Filter for Tourism
                mask_tourism = pd.Series([False] * len(chunk))
                for col in search_columns:
                    if col in chunk.columns:
                        mask_tourism |= chunk[col].apply(lambda x: check_keywords(x, keywords_tourism))
                
                df_tourism = chunk[mask_tourism]
                if not df_tourism.empty:
                    mode = 'w' if not tourism_header_written else 'a'
                    header = not tourism_header_written
                    df_tourism.to_csv(output_tourism, mode=mode, header=header, index=False, sep=';', quotechar='"')
                    tourism_header_written = True

        except Exception as e:
            print(f"Error processing {file_path}: {e}")

    print("Processing complete.")
    print(f"Health Mind tenders saved to: {output_health_mind}")
    print(f"Tourism tenders saved to: {output_tourism}")

if __name__ == "__main__":
    process_files()
