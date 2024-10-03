def main(model_name):
    import numpy as np
    import tensorflow as tf
    from tensorflow.keras.layers import Dense, Dropout
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.utils import to_categorical

    X = np.random.randn(1000, 12)  
    Y = np.sum(X[:, :], axis=1) > 0  
    Y = to_categorical(Y, num_classes=2)  

    Model = Sequential()

    Model.add(Dense(32, input_dim=12, activation='relu'))

    for i in range(4):
        Model.add(Dense(2**(5+i), activation='relu'))
        Model.add(Dropout(0.2))

    Model.add(Dense(2, activation='softmax')) 

    Model.summary()

    Model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss=tf.keras.losses.CategoricalCrossentropy(),
        metrics=[tf.keras.metrics.CategoricalAccuracy()]
    )

    my_callbacks = [
        tf.keras.callbacks.EarlyStopping(patience=5),
    ]

    Model.fit(x=X, y=Y, batch_size=32, epochs=20, verbose=1, validation_split=0.1, callbacks=my_callbacks)
    result = Model.evaluate(X,Y)
    return result