def main(model_name):
    import numpy as np
    import tensorflow as tf

    FILENAME = 'model_of.h5'
    EPOCHS = 100
    BATCH_SIZE = 1024

    # Load MNIST dataset
    mnist = tf.keras.datasets.mnist
    (x_train, y_train), (x_test, y_test) = mnist.load_data()

    # Preprocess the data
    x_train, x_test = x_train / 255.0, x_test / 255.0

    # Define the model with dropout layers
    model = tf.keras.models.Sequential([
        tf.keras.layers.Flatten(input_shape=(28, 28)),
        tf.keras.layers.Dense(512, activation=tf.nn.relu),
        tf.keras.layers.Dropout(0.2),  # Dropout layer
        tf.keras.layers.Dense(10, activation=tf.nn.softmax)
    ])

    # Compile the model
    model.compile(optimizer='adam',
                loss='sparse_categorical_crossentropy',
                metrics=['accuracy'])

    # Define early stopping callback
    early_stopping = tf.keras.callbacks.EarlyStopping(monitor='val_loss', patience=3)

    # Train the model with early stopping
    history = model.fit(x_train, y_train, epochs=EPOCHS, batch_size=BATCH_SIZE, 
                        validation_split=0.33, callbacks=[early_stopping])

    # Evaluate on training set
    train_loss, train_acc = model.evaluate(x_train, y_train, batch_size=BATCH_SIZE)
    print('Train:', train_acc)

    # Evaluate on test set
    test_loss, test_acc = model.evaluate(x_test, y_test, batch_size=BATCH_SIZE)
    print('Test:', test_acc)

    # Save the model
    model.save(FILENAME)
    return [test_loss, test_acc]
