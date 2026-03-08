# Elevator simulation

Design an elevators system that complies to the following definitions:

1. An elevator can stop to pickup a person if it is in its path
2. The best elevator is the one with minimum stops until it picks me up
3. Every elevator request is assigned in a sequential manner

- Assumptions:
    1. 5 Elevators (A,b,C,D,E)
    2. 10 Floors
    3. When calculating the score for the best elevator i gave more weight to "fewer stops" over "pickup distance"
    4. Edge case when every elevator is above/below the person floor i will return an error message


## How to run the project

```bash
npm install
npm run dev
```

## How to run the tests

```bash
npm install
npm run test:run
```

To run tests in watch mode (re-run on file changes):

```bash
npm run test
```
