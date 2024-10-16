import tensorflow as tf
import os

def generate_dummy_data():
    X_train = tf.random.normal((784, 300, 7))
    y_train = tf.random.normal((784, 300, 1))
    X_test = tf.random.normal((124, 300, 7))
    y_test = tf.random.normal((124, 300, 1)) 
    return X_train, y_train, X_test, y_test

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    X_train, y_train, X_test, y_test = generate_dummy_data()
    batchsize = 4
    model = tf.keras.Sequential()
    model.add(tf.keras.layers.Masking(mask_value=0, batch_input_shape=(batchsize, X_train.shape[1], X_train.shape[2])))
    model.add(tf.keras.layers.Bidirectional(tf.keras.layers.LSTM(200, return_sequences=True, stateful=True)))
    model.add(tf.keras.layers.TimeDistributed(tf.keras.layers.Dense(1)))
    model.compile(loss="mse", optimizer=tf.keras.optimizers.Adam(0.001))
    model.fit(X_train, y_train, batch_size=batchsize, epochs=1)
    model.save(model_filename)
    model.reset_states()
    model.predict(X_test, batch_size=batchsize)
    score = model.evaluate(X_test, y_test, batch_size=batchsize, verbose=0)
    return score

if __name__ == "__main__":
    score = main('mymodel')
    print(f"Test score: {score}")

