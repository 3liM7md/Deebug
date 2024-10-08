def main(model_name):
    import pandas as pd
    import numpy as np
    import matplotlib.pyplot as plt
    import keras
    from keras.datasets import mnist
    import warnings
    warnings.filterwarnings('ignore')
    from keras.utils import to_categorical

    from keras.models import Sequential
    from keras.layers import Conv2D, MaxPooling2D
    from keras.layers import Activation, Flatten, Dropout, Dense

    #hd=pd.read_hdf('data.h5')
    (X_train, y_train), (X_test, y_test) = mnist.load_data()

    X_train = X_train.reshape(X_train.shape[0], 28, 28, 1)
    X_test = X_test.reshape(X_test.shape[0], 28, 28, 1)
    y_train = to_categorical(y_train)
    y_test = to_categorical(y_test)


    X_train = X_train.astype('float32')/255
    X_test = X_test.astype('float32')/255


    input_shape = (28, 28, 1)
    n_classes = 10
    batch_size = 1024*8
    epochs = 200

    model=Sequential()
    model.add(Conv2D(filters=32,kernel_size=(4,4),strides=(1,1),padding='same',activation='relu',input_shape=input_shape))

    model.add(MaxPooling2D(pool_size=(2,2)))#,strides=(1,1)))

    model.add(Conv2D(filters=64,kernel_size=(4,4),strides=(1,1),padding='same',activation='relu'))
    model.add(MaxPooling2D(pool_size=(2,2),strides=(1,1)))

    model.add(Flatten())

    model.add(Dense(1000,activation='relu'))
    model.add(Dense(n_classes,activation='softmax'))

    model.compile(loss=keras.losses.categorical_crossentropy,optimizer=keras.optimizers.SGD(lr=0.05),metrics=["accuracy"])
    from keras.callbacks import EarlyStopping
    early_stopping = EarlyStopping(monitor='val_loss', patience=3)
    model.fit(X_train, y_train, batch_size=batch_size, epochs=epochs, verbose=1,
            validation_data=(X_test, y_test), callbacks=[early_stopping])

    result = model.evaluate(X_test,y_test,verbose=0)
    return result