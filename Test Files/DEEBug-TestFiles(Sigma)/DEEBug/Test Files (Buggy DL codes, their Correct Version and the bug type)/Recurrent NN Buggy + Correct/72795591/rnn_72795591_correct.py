import numpy as np
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from tensorflow.keras import models, layers

def generate_dummy_data(num_samples):
    text_data = ["This is a sample text"] * num_samples
    labels = np.random.randint(0, 2, size=(num_samples,))
    return text_data, labels

def create_tfidf_vectors(text_data):
    vectorizer = TfidfVectorizer(ngram_range=(1, 2), use_idf=True, analyzer='word', max_features=5000)
    vectors = vectorizer.fit_transform(text_data).toarray()
    return vectors

def create_model(input_shape):
    model = models.Sequential()
    model.add(layers.LSTM(64, input_shape=input_shape, activation='relu'))
    model.add(layers.Dropout(0.2))
    model.add(layers.Dense(32, activation='relu'))
    model.add(layers.Dropout(0.2))
    model.add(layers.Dense(1, activation='sigmoid'))
    model.compile(loss='binary_crossentropy', optimizer='adam', metrics=['accuracy'])
    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    text_data, labels = generate_dummy_data(num_samples=28619)
    train_data = text_data[:22895]
    test_data = text_data[22895:]
    y_train = labels[:22895]
    y_test = labels[22895:]
    train_vector = create_tfidf_vectors(train_data)
    test_vector = create_tfidf_vectors(test_data)
    train_vector = train_vector[..., None]
    test_vector = test_vector[..., None]
    input_shape = train_vector.shape[1:]
    model = create_model(input_shape)
    model.fit(train_vector, y_train, validation_data=(test_vector, y_test), epochs=10, batch_size=1024)
    model.save(model_filename)
    score = model.evaluate(test_vector, y_test, verbose=0)
    return score

if __name__ == "__main__":
    score = main('my_model')
    print("Test loss:", score[0])
    print("Test accuracy:", score[1])

