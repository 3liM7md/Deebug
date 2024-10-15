def main(model_name):
    import tensorflow as tf
    import keras
    from keras.models import Sequential
    from keras.layers import Conv2D, MaxPooling2D, Dropout, Flatten, Dense
    from keras.datasets import cifar10

    LOSS = 'categorical_crossentropy'
    OPTIMIZER = 'adam'

    def model_build():
        model = Sequential()

        # 1
        model.add(Conv2D(
            filters=32,
            kernel_size=(5,5),
            padding='same',
            activation='relu',
            input_shape=(32,32,3),
            kernel_regularizer='l2',
        ))
        model.add(MaxPooling2D(
            pool_size=(2,2),
            padding='same'
        ))

        # 2
        model.add(Conv2D(
            filters=64,
            kernel_size=(5,5),
            padding='same',
            activation='relu',
            kernel_regularizer='l2',
        ))
        model.add(MaxPooling2D(
            pool_size=(2,2),
            padding='same'
        ))

        # 3
        model.add(Flatten())
        model.add(Dense(
            units=512,
            activation='relu',
            kernel_regularizer='l2',
        ))

        # 4
        model.add(Dense(
        units=10,
        activation='softmax'
        ))

        model.compile(
        loss=LOSS,
        optimizer=OPTIMIZER,
        metrics=['accuracy']
        )

        return model

    def load_dataset():
        (X_train, Y_train), (X_test, Y_test) = cifar10.load_data()

        X_train = X_train.astype('float32')
        X_test = X_test.astype('float32')
        X_train = X_train / 255.0
        X_test = X_test / 255.0

        return (X_train, Y_train), (X_test, Y_test)

    model = model_build()
    (X_train, Y_train), (X_test, Y_test) = load_dataset()

    model.fit(
    x=X_train, y=Y_train,
    epochs=10,
    batch_size=32,
    verbose=1,
    )

    result = model.evaluate(
    x=X_test, y=Y_test,
    verbose=1,
    )
    return result