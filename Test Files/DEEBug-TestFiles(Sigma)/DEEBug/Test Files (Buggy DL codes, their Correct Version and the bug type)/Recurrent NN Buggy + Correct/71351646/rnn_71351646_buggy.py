import numpy as np
import os
from keras import models, layers, losses, metrics, optimizers

def generate_dummy_data(n_samples=500, n_timesteps=169, n_features=30):
  X = np.random.random((n_samples, n_timesteps, n_features))
  y = np.random.random((n_samples, 31, n_features))
  return X, y

def main(model):
  script_path = os.path.realpath(__file__) 
  script_name = os.path.basename(script_path)  
  script_base_name = os.path.splitext(script_name)[0] 
  model_filename = f"{script_base_name}.h5"
    
  X_train, y_train = generate_dummy_data()
  metric = metrics.mean_absolute_percentage_error
  opt = optimizers.RMSprop(learning_rate=0.005)

  model = models.Sequential()
  model.add(layers.LSTM(30, return_sequences=True, activation='tanh'))
  model.add(layers.Dense(5, activation='relu'))
  model.add(layers.Dense(31, activation='linear'))

  model.compile(loss='mse',
                optimizer=opt,
                metrics=[metric])

  model.fit(X_train, y_train,
            epochs=5,
            batch_size=32,
            verbose=0)
  model.save(model_filename)
  score = model.evaluate(X_train, y_train, verbose=0)
  return score

if __name__ == '__main__':
  main('dummy_model')

