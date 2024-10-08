import tensorflow as tf
from tensorflow.keras import layers
import numpy as np

def main(model):
    mnist = tf.keras.datasets.mnist
    (x_train_full, y_train_full), (x_test, y_test) = mnist.load_data()
    x_train_full = x_train_full.reshape((-1, 784)).astype('float32') / 255
    x_test = x_test.reshape((-1, 784)).astype('float32') / 255
    x_train = x_train_full[:5000]
    y_train = y_train_full[:5000]
    x_test = x_test[:2000]
    y_test = y_test[:2000]

    nb_classes = 10
    y_train_onehot = tf.keras.utils.to_categorical(y_train, num_classes=nb_classes)
    y_test_onehot = tf.keras.utils.to_categorical(y_test, num_classes=nb_classes)

    batch_size = 32
    epochs = 10
    alpha = 0.0001
    lambda_ = 0
    h1 = 50

    model = tf.keras.Sequential()
    model.add(layers.Dense(784, input_shape=(784,)))
    model.add(layers.Dense(h1, activation='relu', kernel_regularizer=tf.keras.regularizers.l2(lambda_)))
    model.add(layers.Dense(10, activation='sigmoid', kernel_regularizer=tf.keras.regularizers.l2(lambda_)))

    model.compile(optimizer=tf.keras.optimizers.SGD(learning_rate=alpha),
                  loss='categorical_crossentropy',
                  metrics=['accuracy'])

    model.fit(x_train, y_train_onehot, epochs=epochs, batch_size=batch_size)
    score = model.evaluate(x_test, y_test_onehot, verbose=0)
    model.save(model) 
    return score

score = main("my_mnist_model")
print("Test score:", score)