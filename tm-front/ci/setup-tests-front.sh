#!/bin/bash

# Set the correct environments.ts file
cd ./src/environments/ || exit

rm environment.ts
mv environment.ci.ts environment.ts