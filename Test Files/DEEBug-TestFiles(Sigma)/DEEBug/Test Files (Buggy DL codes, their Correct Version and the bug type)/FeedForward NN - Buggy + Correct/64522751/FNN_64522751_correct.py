def main(model_name):
    import tensorflow as tf
    from tensorflow.keras import datasets, layers, models
    from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint

    # Load CIFAR-10 dataset
    (train_images, train_labels), (test_images, test_labels) = datasets.cifar10.load_data()

    # Filter the dataset to use only 1000 images per class
    selected_indices_train = []
    selected_indices_test = []
    for i in range(10):
        indices_train = [index for index, label in enumerate(train_labels) if label == i][:1000]
        indices_test = [index for index, label in enumerate(test_labels) if label == i][:100]
        selected_indices_train.extend(indices_train)
        selected_indices_test.extend(indices_test)

    train_images = train_images[selected_indices_train]
    train_labels = train_labels[selected_indices_train]
    test_images = test_images[selected_indices_test]
    test_labels = test_labels[selected_indices_test]

    # Normalize the pixel values
    train_images = train_images / 255.0
    test_images = test_images / 255.0

    # Model architecture
    cnn = models.Sequential()
    cnn.add(layers.Conv2D(25, (3, 3), input_shape=(32, 32, 3)))
    cnn.add(layers.MaxPooling2D((2, 2)))
    cnn.add(layers.Activation('relu'))
    cnn.add(layers.Conv2D(50, (3, 3)))
    cnn.add(layers.MaxPooling2D((2, 2)))
    cnn.add(layers.Activation('relu'))
    cnn.add(layers.Conv2D(100, (3, 3)))
    cnn.add(layers.MaxPooling2D((2, 2)))
    cnn.add(layers.Activation('relu'))
    cnn.add(layers.Flatten())
    cnn.add(layers.Dense(100))
    cnn.add(layers.Activation('relu'))
    cnn.add(layers.Dense(10))
    cnn.add(layers.Activation('softmax'))

    # Compilation
    EPOCHS = 200
    BATCH_SIZE = 1024
    LEARNING_RATE = 0.001

    cnn.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=LEARNING_RATE),
                loss='sparse_categorical_crossentropy',
                metrics=['accuracy'])

    # Define callbacks
    checkpoint_path = "model_checkpoint.h5"
    es = EarlyStopping(monitor='val_loss', mode='min', verbose=1, patience = 5)
    mc = ModelCheckpoint(filepath=checkpoint_path, monitor='val_accuracy', mode='max', verbose=1, save_best_only=True)

    # Training
    history_cnn = cnn.fit(train_images, train_labels, epochs=EPOCHS, batch_size=BATCH_SIZE,
                    validation_data=(test_images, test_labels),callbacks=[es, mc],verbose=0)
    result = cnn.evaluate(test_images, test_labels, batch_size = BATCH_SIZE)
    return result