import tensorflow as tf
import os

num_examples = 1000
input_shape = (32, 1000)
x_train = tf.random.normal(shape=(num_examples, *input_shape))
y_train = tf.random.uniform(shape=(num_examples,), minval=0, maxval=10, dtype=tf.int64)

num_classes = 10
batch_size = 64

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
     
    model = tf.keras.Sequential()
    model.add(tf.keras.layers.Masking(mask_value=0.0, input_shape=input_shape))
    model.add(tf.keras.layers.LSTM(64, return_sequences=True))
    model.add(tf.keras.layers.LSTM(32))
    model.add(tf.keras.layers.Dense(32, activation='relu'))
    model.add(tf.keras.layers.Dense(32, activation='relu'))
    model.add(tf.keras.layers.Dense(num_classes, activation='softmax'))

    model.compile(
        loss='sparse_categorical_crossentropy',
        optimizer='adam',
        metrics=['accuracy']
    )

    model.fit(x_train, y_train, batch_size=batch_size, epochs=1)
    model.save(model_filename)
    x_test = tf.random.normal(shape=(num_examples, *input_shape))
    y_test = tf.random.uniform(shape=(num_examples,), minval=0, maxval=10, dtype=tf.int64)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

if __name__ == '__main__':
    test_score = main('lstm_model')
    print(f"Test Score: {test_score}")