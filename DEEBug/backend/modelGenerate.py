import os
import csv
import numpy as np
import tensorflow as tf
from sklearn.datasets import make_regression
from keras.models import Sequential
from keras.layers import Dense, Input
from keras import optimizers
from tensorflow.keras.callbacks import Callback
#Function for accuracy calculation 
def regression_accuracy(y_true, y_pred):
    tolerance = 0.1  
    return tf.reduce_mean(tf.cast(tf.abs(y_true - y_pred) <= tolerance, tf.float32))
#Callback made to generate the metrics 
class MetricsLoggingCallback(Callback):
    def __init__(self, filename, train_data, large_weight_threshold=0.5):
        super().__init__()
        self.filename = filename
        self.train_data = train_data
        self.large_weight_threshold = large_weight_threshold
        self.loss_history = []
        self.acc_history = []
        self.last_mean_weight = None
        self.last_std_weight = None
 
        os.makedirs(os.path.dirname(self.filename), exist_ok=True)
        with open(self.filename, 'w', newline='') as file:
            writer = csv.writer(file)
            headers = [
                'epoch', 'train_loss', 'train_acc', 'val_loss', 'val_acc',
                'large_weight_count', 'acc_gap_too_big', 'loss_oscillation', 'dying_relu',
                'gradient_vanish', 'gradient_explode', 'decrease_acc_count', 'increase_loss_count',
                'cons_mean_weight_count', 'cons_std_weight_count', 'nan_weight_count', 'nan_gradients_count',
                'saturated_activation', 'mean_gradient', 'gradient_std', 'gradient_max',
                'gradient_min', 'gradient_median'
            ]
            writer.writerow(headers)
    # The main usage is that it helps in logging the metrics after each epoch
    def on_epoch_end(self, epoch, logs=None):
        logs = logs or {}

        # Metrics to calculate training loss, validation loss, training accuracy and validation accuracy
        train_loss = logs.get('loss', np.nan)
        val_loss = logs.get('val_loss', np.nan)
        train_acc = logs.get('regression_accuracy', np.nan)
        val_acc = logs.get('val_regression_accuracy', np.nan)
        # To analyze the gradients to detect problems like vanishing and exploding during training
        gradients = self._get_gradients()
        gradient_values = [g.numpy().flatten() for g in gradients if g is not None] if gradients else []
        all_gradients = np.concatenate(gradient_values) if gradient_values else np.array([])
        gradient_vanish = 1 if len(all_gradients) > 0 and np.abs(all_gradients).max() < 1e-5 else 0
        gradient_explode = 1 if len(all_gradients) > 0 and np.abs(all_gradients).max() > 1e3 else 0
        nan_gradients_count = np.isnan(all_gradients).sum() if len(all_gradients) > 0 else 0
        # To calculate the calculations based on the gradients
        mean_gradient = np.mean(all_gradients) if len(all_gradients) > 0 else np.nan
        gradient_std = np.std(all_gradients) if len(all_gradients) > 0 else np.nan
        gradient_max = np.max(all_gradients) if len(all_gradients) > 0 else np.nan
        gradient_min = np.min(all_gradients) if len(all_gradients) > 0 else np.nan
        gradient_median = np.median(all_gradients) if len(all_gradients) > 0 else np.nan
        # To detect issues while training for inconsistency by checking weights
        weights = np.concatenate([w.flatten() for w in self.model.get_weights() if w.size > 0])
        mean_weight = np.mean(weights)
        std_weight = np.std(weights)
        nan_weight_count = np.isnan(weights).sum()
        large_weight_count = (np.abs(weights) > self.large_weight_threshold).sum()
        cons_mean_weight_count = 1 if self.last_mean_weight == mean_weight else 0
        cons_std_weight_count = 1 if self.last_std_weight == std_weight else 0
        self.last_mean_weight = mean_weight
        self.last_std_weight = std_weight

        # To check the history for training loss and training accuracy
        self.acc_history.append(train_acc)
        self.loss_history.append(train_loss)
        decrease_acc_count = 1 if len(self.acc_history) > 1 and self.acc_history[-2] > train_acc else 0
        increase_loss_count = 1 if len(self.loss_history) > 1 and self.loss_history[-2] < train_loss else 0
        loss_oscillation = 0
        if len(self.loss_history) > 1:
            loss_oscillation = 1 if np.abs(self.loss_history[-2] - train_loss) > 0.01 else 0

        # To identify the issues regarding the gaps in performance using activations 
        dying_relu = self._check_dying_relu()
        saturated_activation = self._check_saturated_activation()
        acc_gap_too_big = 1 if abs(train_acc - val_acc) > 0.1 else 0

        # The headers to be written in the CSV file generated in correct sequence
        with open(self.filename, 'a', newline='') as file:
            writer = csv.writer(file)
            writer.writerow([
                epoch, train_loss, train_acc, val_loss, val_acc,
                large_weight_count, acc_gap_too_big, loss_oscillation, dying_relu,
                gradient_vanish, gradient_explode, decrease_acc_count, increase_loss_count,
                cons_mean_weight_count, cons_std_weight_count, nan_weight_count, nan_gradients_count,
                saturated_activation, mean_gradient, gradient_std, gradient_max,
                gradient_min, gradient_median
            ])

    # To calculate the gradients using some training data
    def _get_gradients(self): 
        gradients = []
        for x_batch, y_batch in self.train_data.take(1):
            with tf.GradientTape() as tape:
                predictions = self.model(x_batch, training=True)
                loss = self.model.compiled_loss(y_batch, predictions)
            gradients = tape.gradient(loss, self.model.trainable_weights)
        return gradients

    # To check for issues related to dying ReLU
    def _check_dying_relu(self): 
        dying_relu_count = 0
        for layer in self.model.layers:
            if hasattr(layer, 'activation') and layer.activation.__name__ == 'relu':
                activation_values = self._get_activation_values(layer)
                if activation_values is not None:
                    non_positive_ratio = np.mean(activation_values <= 0)
                    if non_positive_ratio > 0.5:
                        dying_relu_count += 1
        return dying_relu_count

    # To identify the saturation levels in activations 
    def _check_saturated_activation(self):
        saturated_count = 0
        total_count = 0
        for layer in self.model.layers:
            if hasattr(layer, 'activation') and layer.activation.__name__ in ['sigmoid', 'tanh']:
                activations = self._get_activation_values(layer)
                if activations is not None:
                    saturated = (activations >= 0.99) | (activations <= -0.99)
                    saturated_count += np.sum(saturated)
                    total_count += activations.size
        return (saturated_count / total_count) if total_count > 0 else 0

    #To get the activations values in a particular layer
    def _get_activation_values(self, layer):
        @tf.function
        def get_partial_model_output(inputs):
            partial_model = tf.keras.Model(self.model.input, layer.output)
            return partial_model(inputs, training=False)

        try:
            inputs = next(iter(self.train_data))[0]
            activations = get_partial_model_output(inputs)
            return activations.numpy()
        except Exception as e:
            print(f"Error computing activations for layer {layer.name}: {e}")
            return None

def generateModel(log_filename="training_logs/training_logs.csv"):
    try:
        # Creating a sample dataset 
        X, y = make_regression(n_samples=1000, n_features=1, noise=10.0, random_state=42)
        X = (X - X.mean()) / X.std()  
        X = X.astype('float32')
        y = y.astype('float32').reshape(-1, 1)

        # Dividing the data into training and validation for future operations purpose
        train_size = int(0.8 * len(X))
        X_train, X_val = X[:train_size], X[train_size:]
        y_train, y_val = y[:train_size], y[train_size:]

        # To convert the traning data into useful dataset
        train_data = tf.data.Dataset.from_tensor_slices((X_train, y_train)).batch(16)

        # The model is being defined below
        model = Sequential([
            Input(shape=(1,)),
            Dense(50, activation='relu', kernel_initializer='he_normal'),
            Dense(30, activation='relu', kernel_initializer='he_normal'),
            Dense(1, activation='linear')
        ])

        sgd = optimizers.SGD(learning_rate=0.001)
        model.compile(loss='mse', optimizer=sgd, metrics=[regression_accuracy])

        logging_callback = MetricsLoggingCallback(log_filename, train_data)

        # Training the model with a set of epochs, batch_size, validation_data and verbose
        model.fit(X_train, y_train, epochs=50, batch_size=16, validation_data=(X_val, y_val),
                  verbose=1, callbacks=[logging_callback])

        print(f"Training complete. Logs saved to {log_filename}")
        return log_filename
    except Exception as e:
        print("Error during model generation:", e)
        return None
