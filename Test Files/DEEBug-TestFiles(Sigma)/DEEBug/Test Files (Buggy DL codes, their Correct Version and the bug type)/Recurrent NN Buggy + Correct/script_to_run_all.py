import os
import subprocess

root_directory = os.getcwd()
virtual_env_name = 'myenv'

python_interpreter = os.path.join(root_directory, virtual_env_name, 'bin', 'python')

for folder_name in os.listdir(root_directory):
    folder_path = os.path.join(root_directory, folder_name)

    if os.path.isdir(folder_path):
        expected_file_name = f'rnn_{folder_name}_correct.py'
        expected_file_path = os.path.join(folder_path, expected_file_name)
        if os.path.exists(expected_file_path):
            try:
                subprocess.run([python_interpreter, expected_file_path], check=True)
                print(f"File '{expected_file_name}' in folder '{folder_name}' compiled successfully.")
            except subprocess.CalledProcessError as e:
                print(f"Error: File '{expected_file_name}' in folder '{folder_name}' failed to compile.")
        else:
            print(f"Error: File '{expected_file_name}' not found in folder '{folder_name}'.")
        
