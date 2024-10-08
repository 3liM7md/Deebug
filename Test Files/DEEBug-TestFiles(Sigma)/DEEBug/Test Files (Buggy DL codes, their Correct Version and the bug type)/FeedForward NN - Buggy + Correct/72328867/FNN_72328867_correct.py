def main(model_name):
    import numpy as np
    import tensorflow as tf

    # Dummy data
    X_train = np.random.rand(100, 9000)
    Y_train = (np.sum(X_train, axis=1) > 4500).astype(int).reshape(-1, 1)

    # Reshape X_train for Conv1D input
    X_train_vector = X_train.reshape(-1, 9000, 1)

    # Define the model
    CNN = tf.keras.models.Sequential()
    CNN.add(tf.keras.layers.Conv1D(120, kernel_size=3, padding='valid', activation='relu', input_shape=(9000, 1)))
    CNN.add(tf.keras.layers.MaxPooling1D(2))
    CNN.add(tf.keras.layers.Dropout(0.2))
    CNN.add(tf.keras.layers.Flatten())

    CNN.add(tf.keras.layers.Dense(200, activation='relu'))
    CNN.add(tf.keras.layers.Dense(20, activation='relu'))
    CNN.add(tf.keras.layers.Dense(1, activation='sigmoid'))

    # Compile the model
    CNN.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])

    # Train the model
    CNN.fit(X_train_vector, Y_train, epochs=10, batch_size=32)
    score = CNN.evalute(X_train_vector)
    return score