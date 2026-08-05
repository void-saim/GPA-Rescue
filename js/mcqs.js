const mcqsData = [
  // SECTION 1: TRANSLATORS & PROGRAMMING LANGUAGES
  {
    id: 1,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Hafiz Muhammad Umar Munir has completed writing a program in assembly language. Which software should be used to translate it into machine language before execution?",
    options: ["Compiler", "Linker", "Interpreter", "Assembler"],
    answer: 3,
    explanation: "An Assembler is a computer program that translates assembly language statement code into executable machine code."
  },
  {
    id: 2,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "A software trainer asks students to use a translator that executes the program immediately after translating each statement, making debugging easier. Which translator best fits this?",
    options: ["Linker", "Interpreter", "Compiler", "Assembler"],
    answer: 1,
    explanation: "An Interpreter translates and executes code line-by-line immediately, allowing programmers to pinpoint errors on specific lines quickly during debugging."
  },
  {
    id: 3,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "A software company develops an application that customers will execute thousands of times without modifying its source code. Which approach is most suitable?",
    options: ["Interpreting every time", "Assembler", "Compiling before distribution", "Converting to assembly"],
    answer: 2,
    explanation: "Compiling translates the source code once into an executable binary file (.exe), which executes directly on the CPU at maximum speed without re-translation."
  },
  {
    id: 4,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Which statement best describes object code?",
    options: [
      "Final executable",
      "Original program",
      "Translated version produced before final executable",
      "Comments"
    ],
    answer: 2,
    explanation: "Object code (.obj or .o) is the machine-readable code produced by a compiler from source code before the linker combines it into a final standalone executable."
  },
  {
    id: 5,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Which statement correctly distinguishes a high-level language from a low-level language?",
    options: [
      "High-level languages are easier for humans and machine-independent.",
      "Written in binary.",
      "Execute without processors.",
      "Low-level is more portable."
    ],
    answer: 0,
    explanation: "High-level languages (like C++, Python, Java) use human-readable syntax and are portable across different CPU architectures."
  },
  {
    id: 6,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Which statement best explains portability in programming?",
    options: [
      "Executes without translation.",
      "Moved to another compatible platform with little/no modification.",
      "Occupies less memory.",
      "Runs faster."
    ],
    answer: 1,
    explanation: "Portability refers to the capability of software to be moved from one hardware or operating system environment to another with minimal code changes."
  },
  {
    id: 7,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Which of the following tasks is most likely to require assembly language?",
    options: [
      "Online shopping site",
      "Attendance system",
      "Firmware for direct hardware control",
      "Library database"
    ],
    answer: 2,
    explanation: "Assembly language provides low-level control over register manipulation and precise hardware instructions needed in microcontroller firmware and OS kernels."
  },
  {
    id: 8,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Before a C++ program can become an executable application, it must first be translated. What is the original program called?",
    options: ["Object code", "Executable code", "Source code", "Machine code"],
    answer: 2,
    explanation: "The human-written code written in C++ files (.cpp) is called source code."
  },
  {
    id: 9,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Muhammad Wajid Wali corrected a logical mistake in his C++ source code after compiling it successfully. What should he do before running the updated program?",
    options: [
      "Recompile the source code.",
      "Translate using an assembler.",
      "Execute the old executable.",
      "Restart the compiler."
    ],
    answer: 0,
    explanation: "Any modification made to the source code requires recompilation so that changes are compiled into a new updated binary executable."
  },
  {
    id: 10,
    sectionId: 1,
    sectionName: "Translators & Programming Languages",
    question: "Which software specifically converts assembly language into machine language?",
    options: ["Compiler", "Loader", "Linker", "Assembler"],
    answer: 3,
    explanation: "An Assembler directly converts assembly mnemonics (like MOV, ADD) into binary machine instructions."
  },

  // SECTION 2: IDENTIFIERS, DATA TYPES & OPERATORS
  {
    id: 11,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which statement about C++ identifiers is correct?",
    options: [
      "May begin with a digit.",
      "Cannot contain digits.",
      "May contain letters, digits, and underscores.",
      "Spaces are allowed."
    ],
    answer: 2,
    explanation: "C++ identifier rules state that names can contain uppercase and lowercase letters, digits (0-9), and underscores (_), but cannot start with a digit or contain spaces."
  },
  {
    id: 12,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which of the following is a reserved keyword in C++ and therefore cannot be used as an identifier?",
    options: ["result", "total", "while", "marks"],
    answer: 2,
    explanation: "'while' is a built-in control flow loop keyword in C++ and cannot be re-used as variable or identifier names."
  },
  {
    id: 13,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which of the following is an example of implicit type casting?",
    options: [
      "Programmer manually converting.",
      "Compiler automatically converting one data type into another.",
      "Changing a variable name.",
      "Declaring a constant."
    ],
    answer: 1,
    explanation: "Implicit type conversion (coercion) is performed automatically by the compiler when evaluated expressions combine compatible data types (e.g. int to double)."
  },
  {
    id: 14,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Consider the statement: int x = (int) 5.7; What type of conversion is being performed?",
    options: [
      "Implicit conversion",
      "Explicit conversion",
      "Automatic conversion",
      "String conversion"
    ],
    answer: 1,
    explanation: "Using cast operators like `(int)` forces explicit conversion (casting) written intentionally by the programmer."
  },
  {
    id: 15,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "What happens when a floating-point value is converted into an integer using type casting?",
    options: [
      "Decimal portion is removed.",
      "Becomes a string.",
      "Integer part is removed.",
      "Error is generated."
    ],
    answer: 0,
    explanation: "Casting a float/double to int truncates the fractional decimal part (e.g. 5.7 becomes 5)."
  },
  {
    id: 16,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which logical operator returns true only when both conditions are true?",
    options: ["||", "&&", "!", "%"],
    answer: 1,
    explanation: "The logical AND operator (`&&`) evaluates to true if and only if both left and right operands evaluate to true."
  },
  {
    id: 17,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which operator is used to find the remainder after division?",
    options: ["/", "%", "*", "+"],
    answer: 1,
    explanation: "The modulus operator (`%`) calculates the remainder after integer division (e.g. 10 % 3 = 1)."
  },
  {
    id: 18,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which modifier allows an integer type to store only non-negative values?",
    options: ["signed", "unsigned", "short", "long"],
    answer: 1,
    explanation: "The `unsigned` modifier eliminates negative range allocation, doubling the positive integer capacity starting from 0."
  },
  {
    id: 19,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which modifier is generally used to increase the storage capacity of an integer?",
    options: ["unsigned", "short", "long", "signed"],
    answer: 2,
    explanation: "The `long` modifier expands the bit-width of integer variables (e.g., `long int` or `long long int`)."
  },
  {
    id: 20,
    sectionId: 2,
    sectionName: "Identifiers, Data Types & Operators",
    question: "Which statement about operator precedence is correct?",
    options: [
      "Determines the order in which operators are evaluated.",
      "Decides variable names.",
      "Converts types automatically.",
      "Controls memory."
    ],
    answer: 0,
    explanation: "Operator precedence dictates which operations are evaluated first in complex mathematical or logical expressions."
  },

  // SECTION 3: SELECTION STRUCTURES (IF/ELSE/SWITCH)
  {
    id: 21,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "What is the main purpose of a selection structure in C++?",
    options: [
      "Repeat statements.",
      "Make decisions based on conditions.",
      "Store multiple values.",
      "Define functions."
    ],
    answer: 1,
    explanation: "Selection structures (`if`, `else`, `switch`) choose which block of code to execute depending on boolean condition expressions."
  },
  {
    id: 22,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Which part of an if-else statement executes when the condition is false?",
    options: ["if block", "else block", "Loop block", "Function block"],
    answer: 1,
    explanation: "When the conditional expression evaluates to false (0), execution transfers to the `else` block."
  },
  {
    id: 23,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Which statement executes when none of the cases match in a switch statement?",
    options: ["else", "default", "otherwise", "continue"],
    answer: 1,
    explanation: "The `default:` label inside a switch statement handles cases where no matching `case` value is found."
  },
  {
    id: 24,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Which keyword is used to exit a case in a switch statement?",
    options: ["continue", "exit", "break", "stop"],
    answer: 2,
    explanation: "The `break;` statement terminates the switch block, preventing execution from falling through to subsequent cases."
  },
  {
    id: 25,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "A programmer wants to assign grades based on different ranges of marks. Which structure is more appropriate?",
    options: [
      "if-else-if ladder",
      "Switch statement",
      "Simple assignment",
      "Loop structure"
    ],
    answer: 0,
    explanation: "An `if-else-if` ladder is suitable for range checks (e.g. `marks >= 80`), whereas `switch` requires discrete values."
  },
  {
    id: 26,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "A university system assigns categories based on percentage ranges (A for >80, B for >60, C for others). Which structure is required?",
    options: ["switch", "if-else-if ladder", "Simple assignment", "Array traversal"],
    answer: 1,
    explanation: "Range testing involves relational operators (`>`, `<`), making `if-else-if` the standard structure."
  },
  {
    id: 27,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "A bank application checks a customer's balance. If sufficient, it processes withdrawal; otherwise, it displays an error. Which structure is required?",
    options: ["if-else", "Simple assignment", "Loop structure", "Function definition"],
    answer: 0,
    explanation: "A binary choice between two alternative actions based on balance validation requires a standard `if-else` block."
  },
  {
    id: 28,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Consider the code snippet:\n```cpp\nint marks = 85;\nif (marks >= 90) cout << \"A+\";\nelse if (marks >= 80) cout << \"A\";\nelse cout << \"B\";\n```\nWhat is the output?",
    code: "int marks = 85;\nif (marks >= 90) cout << \"A+\";\nelse if (marks >= 80) cout << \"A\";\nelse cout << \"B\";",
    options: ["A+", "A", "B", "Compilation Error"],
    answer: 1,
    explanation: "`marks >= 90` is false (85 < 90). The second check `marks >= 80` is true (85 >= 80), so it prints 'A'."
  },
  {
    id: 29,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "What happens if a switch case is missing a break statement?",
    options: [
      "Unintended execution of following cases (fallthrough).",
      "Switch statements cannot have cases.",
      "The value cannot be an integer.",
      "Output statement invalid."
    ],
    answer: 0,
    explanation: "Without a `break`, execution continues ('falls through') into subsequent case blocks regardless of whether their condition matches."
  },
  {
    id: 30,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Consider the code snippet:\n```cpp\nint number = 15;\nif (number > 10) {\n    if (number < 20) { cout << \"Valid\"; }\n    else { cout << \"Large\"; }\n}\n```\nWhat is the output?",
    code: "int number = 15;\nif (number > 10) {\n    if (number < 20) { cout << \"Valid\"; }\n    else { cout << \"Large\"; }\n}",
    options: ["Valid", "Large", "15", "No output"],
    answer: 0,
    explanation: "Outer `15 > 10` is true. Inner `15 < 20` is true. Thus, 'Valid' is printed."
  },
  {
    id: 31,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Consider the code snippet:\n```cpp\nint age = 20;\nif (age >= 18) {\n    if (age < 25) { cout << \"Young Adult\"; }\n}\n```\nWhat will be the output?",
    code: "int age = 20;\nif (age >= 18) {\n    if (age < 25) { cout << \"Young Adult\"; }\n}",
    options: ["Young Adult", "Adult", "20", "No output"],
    answer: 0,
    explanation: "`20 >= 18` is true, and `20 < 25` is true. The inner statement outputs 'Young Adult'."
  },
  {
    id: 32,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Which operator is known as the logical NOT operator?",
    options: ["!", "!=", "&&", "||"],
    answer: 0,
    explanation: "The `!` operator inverts boolean values (e.g. `!true` becomes `false`)."
  },
  {
    id: 33,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Which operator is used to compare whether two values are equal?",
    options: ["=", "==", "!=", "<="],
    answer: 1,
    explanation: "The equality operator `==` compares two operands, whereas single `=` is the assignment operator."
  },
  {
    id: 34,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "A traffic signal program performs different actions for Red, Yellow, and Green signals. Which structure is most appropriate?",
    options: ["switch", "Simple if", "Nested loop", "Function call"],
    answer: 0,
    explanation: "Matching discrete values (like enum or char for colors) is best structured using a `switch` statement."
  },
  {
    id: 35,
    sectionId: 3,
    sectionName: "Selection Structures (if/else/switch)",
    question: "Consider the code snippet:\n```cpp\nint value = 10;\nif (value > 5) {\n    if (value > 15) cout << \"High\";\n    else cout << \"Medium\";\n}\n```\nWhat is the output?",
    code: "int value = 10;\nif (value > 5) {\n    if (value > 15) cout << \"High\";\n    else cout << \"Medium\";\n}",
    options: ["High", "Medium", "10", "No output"],
    answer: 1,
    explanation: "`10 > 5` is true. Inside, `10 > 15` is false, executing the `else` branch which prints 'Medium'."
  },

  // SECTION 4: LOOPS & REPETITION
  {
    id: 36,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "What are the three main parts of a for loop?",
    options: [
      "Initialization, condition, update",
      "Declaration, definition, calling",
      "Input, output, processing",
      "Start, stop, break"
    ],
    answer: 0,
    explanation: "A standard `for` header consists of `for(initialization; condition; update)`."
  },
  {
    id: 37,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Which statement about an infinite loop is correct?",
    options: [
      "Executes only once.",
      "Continues execution without reaching a terminating condition.",
      "Always produces an error.",
      "Cannot contain statements."
    ],
    answer: 1,
    explanation: "An infinite loop occurs when the loop condition never becomes false or no break condition is hit."
  },
  {
    id: 38,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "What is the purpose of the break statement inside a loop?",
    options: [
      "To skip the current iteration only.",
      "To terminate the loop execution.",
      "To restart the loop.",
      "To increase loop counter."
    ],
    answer: 1,
    explanation: "`break;` immediately exits the innermost enclosing loop."
  },
  {
    id: 39,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Which loop structure guarantees that its body will execute at least once?",
    options: ["for loop", "while loop", "do-while loop", "Nested if"],
    answer: 2,
    explanation: "A `do-while` loop evaluates its continuation condition at the end of the iteration body."
  },
  {
    id: 40,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "In a nested loop, how many times does the inner loop execute for each iteration of the outer loop?",
    options: [
      "Depends on the inner loop condition.",
      "Always one time.",
      "Never executes.",
      "Only when outer loop ends."
    ],
    answer: 0,
    explanation: "The inner loop runs completely from its start to finish condition for every single step of the outer loop."
  },
  {
    id: 41,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "A programmer wants to print rows and columns of a matrix. Which concept is required?",
    options: ["Nested loops", "Simple if statement", "Function declaration", "Type modifier"],
    answer: 0,
    explanation: "Matrix grid traversal requires an outer loop for rows and an inner loop for columns."
  },
  {
    id: 42,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "A software system processes employee records until all records are completed. The number of employees is unknown beforehand. Which loop is appropriate?",
    options: ["while loop", "for loop only", "Switch statement", "Nested if"],
    answer: 0,
    explanation: "A `while` loop is ideal for event-driven or unknown iteration counts."
  },
  {
    id: 43,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Consider the code snippet:\n```cpp\nint i = 1;\nwhile (i <= 3) {\n    cout << i;\n    i++;\n}\n```\nWhat is the output?",
    code: "int i = 1;\nwhile (i <= 3) {\n    cout << i;\n    i++;\n}",
    options: ["123", "012", "111", "Infinite loop"],
    answer: 0,
    explanation: "Outputs `1`, increments to 2, outputs `2`, increments to 3, outputs `3`, then condition `4 <= 3` fails. Output is '123'."
  },
  {
    id: 44,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Consider the code snippet:\n```cpp\nint i = 2;\ndo {\n    cout << i;\n    i++;\n} while (i < 2);\n```\nWhat is the output?",
    code: "int i = 2;\ndo {\n    cout << i;\n    i++;\n} while (i < 2);",
    options: ["2", "No output", "23", "Infinite loop"],
    answer: 0,
    explanation: "Body executes first, printing `2` and setting `i=3`. Then condition `3 < 2` is false, so loop terminates. Output is '2'."
  },
  {
    id: 45,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Consider the code snippet:\n```cpp\nfor(int i = 0; i < 3; i++) {\n    cout << \"A\";\n}\n```\nWhat is the output?",
    code: "for(int i = 0; i < 3; i++) {\n    cout << \"A\";\n}",
    options: ["AAA", "A", "000", "No output"],
    answer: 0,
    explanation: "Runs for i=0, 1, 2 (3 iterations total), printing 'A' each time."
  },
  {
    id: 46,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Identify the issue in this code snippet:\n```cpp\nint i = 1;\nwhile (i <= 5) {\n    cout << i;\n}\n```",
    code: "int i = 1;\nwhile (i <= 5) {\n    cout << i;\n}",
    options: [
      "Infinite loop because loop variable is not updated.",
      "Invalid condition.",
      "Cannot cout inside loop.",
      "Will not compile."
    ],
    answer: 0,
    explanation: "Variable `i` remains 1 forever because there is no `i++` inside the loop."
  },
  {
    id: 47,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Consider the code snippet:\n```cpp\nint i = 1;\nwhile (i <= 5) {\n    if (i == 3) break;\n    cout << i;\n    i++;\n}\n```\nWhat is the output?",
    code: "int i = 1;\nwhile (i <= 5) {\n    if (i == 3) break;\n    cout << i;\n    i++;\n}",
    options: ["12345", "12", "345", "Infinite loop"],
    answer: 1,
    explanation: "For i=1: prints '1', i becomes 2. For i=2: prints '2', i becomes 3. For i=3: `i==3` breaks out before printing. Total output is '12'."
  },
  {
    id: 48,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Consider the code snippet:\n```cpp\nfor(int i = 0; i < 2; i++) {\n    for(int j = 0; j < 2; j++) {\n        cout << \"*\";\n    }\n}\n```\nWhat is the output?",
    code: "for(int i = 0; i < 2; i++) {\n    for(int j = 0; j < 2; j++) {\n        cout << \"*\";\n    }\n}",
    options: ["****", "**", "******", "No output"],
    answer: 0,
    explanation: "Outer loop runs 2 times, inner loop runs 2 times per outer iteration -> 2 x 2 = 4 asterisks ('****')."
  },
  {
    id: 49,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "Consider the code snippet:\n```cpp\nfor(int i = 5; i >= 1; i--) {\n    cout << i;\n}\n```\nWhat is the output?",
    code: "for(int i = 5; i >= 1; i--) {\n    cout << i;\n}",
    options: ["12345", "54321", "55555", "Infinite loop"],
    answer: 1,
    explanation: "Loop decrements from 5 down to 1, producing '54321'."
  },
  {
    id: 50,
    sectionId: 4,
    sectionName: "Loops & Repetition",
    question: "What does a loop condition determine?",
    options: [
      "Whether the loop should continue executing.",
      "Variable name.",
      "Data type.",
      "Memory location."
    ],
    answer: 0,
    explanation: "The loop condition is a boolean expression checked before or after iterations to decide whether to continue or exit."
  },

  // SECTION 5: ARRAYS (1D & 2D)
  {
    id: 51,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "What is an array in C++?",
    options: [
      "A collection of elements of the same data type stored in contiguous memory locations.",
      "Different data types stored randomly.",
      "A function.",
      "A loop."
    ],
    answer: 0,
    explanation: "An array is a fixed-size homogeneous data structure that holds elements of the same type in sequential memory addresses."
  },
  {
    id: 52,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "In an array, the first index position is:",
    options: ["0", "1", "-1", "Depends on compiler"],
    answer: 0,
    explanation: "C++ uses zero-based indexing; the first element is located at index 0."
  },
  {
    id: 53,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Which statement is correct about array memory allocation?",
    options: [
      "Elements are stored in consecutive memory locations.",
      "Stored randomly.",
      "Do not require memory.",
      "Different data types."
    ],
    answer: 0,
    explanation: "Arrays guarantee contiguous memory allocation so element addresses can be calculated via pointer arithmetic."
  },
  {
    id: 54,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Which of the following represents a two-dimensional array?",
    options: ["int matrix[3][3];", "int matrix[3];", "int matrix;", "matrix(3,3);"],
    answer: 0,
    explanation: "A 2D array in C++ uses double square brackets specifying `[rows][columns]`."
  },
  {
    id: 55,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "What happens if a program accesses an array index outside its declared range?",
    options: [
      "Undefined behavior may occur.",
      "Automatically increases size.",
      "Always gives correct output.",
      "Array becomes empty."
    ],
    answer: 0,
    explanation: "C++ does not perform automatic array bound checking; out-of-bounds access results in undefined behavior or memory access violation."
  },
  {
    id: 56,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "He needs to store marks of 60 students in the same course. Which data structure should he use?",
    options: ["Array", "Switch statement", "Function", "Pointer only"],
    answer: 0,
    explanation: "Storing multiple values of the same type (student marks) is the fundamental purpose of an array."
  },
  {
    id: 57,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Muhammad wants to represent a chess board in a program. Which data structure is appropriate?",
    options: [
      "Two-dimensional array",
      "One-dimensional array",
      "Single integer",
      "Function parameter"
    ],
    answer: 0,
    explanation: "An 8x8 grid (chess board) is naturally represented by a two-dimensional array `board[8][8]`."
  },
  {
    id: 58,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Creating a program to store temperature readings of 7 days. Which concept is suitable?",
    options: ["One-dimensional array", "Nested if", "Function prototype", "Structure only"],
    answer: 0,
    explanation: "A linear sequence of 7 daily measurements is best stored in a 1D array of size 7."
  },
  {
    id: 59,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Consider the code snippet:\n```cpp\nint arr[3] = {10, 20, 30};\ncout << arr[0];\n```\nWhat is the output?",
    code: "int arr[3] = {10, 20, 30};\ncout << arr[0];",
    options: ["10", "20", "30", "Compilation Error"],
    answer: 0,
    explanation: "`arr[0]` accesses the first element, which is 10."
  },
  {
    id: 60,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Identify the error in this snippet:\n```cpp\nint arr[] = {1, 2, 3, 4};\ncout << arr[4];\n```",
    code: "int arr[] = {1, 2, 3, 4};\ncout << arr[4];",
    options: [
      "Undefined behavior because index 4 does not exist.",
      "Output is 4.",
      "Compilation error.",
      "Size increases."
    ],
    answer: 0,
    explanation: "Array of size 4 has valid indices 0, 1, 2, 3. Index 4 is out-of-bounds causing undefined behavior."
  },
  {
    id: 61,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Consider the code snippet:\n```cpp\nint arr[3] = {1, 2, 3};\nint sum = 0;\nfor(int i=0; i<3; i++)\n    sum += arr[i];\ncout << sum;\n```\nWhat is the output?",
    code: "int arr[3] = {1, 2, 3};\nint sum = 0;\nfor(int i=0; i<3; i++)\n    sum += arr[i];\ncout << sum;",
    options: ["3", "5", "6", "9"],
    answer: 2,
    explanation: "`sum` accumulates 1 + 2 + 3 = 6."
  },
  {
    id: 62,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Consider the code snippet:\n```cpp\nint matrix[2][2] = {{1,2}, {3,4}};\ncout << matrix[1][0];\n```\nWhat is the output?",
    code: "int matrix[2][2] = {{1,2}, {3,4}};\ncout << matrix[1][0];",
    options: ["1", "2", "3", "4"],
    answer: 2,
    explanation: "`matrix[1]` refers to row index 1 (`{3,4}`). Column index 0 of row 1 is `3`."
  },
  {
    id: 63,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Consider the code snippet:\n```cpp\nint arr[4] = {1, 2, 3, 4};\ncout << arr[1] * arr[3];\n```\nWhat is the output?",
    code: "int arr[4] = {1, 2, 3, 4};\ncout << arr[1] * arr[3];",
    options: ["4", "6", "8", "12"],
    answer: 2,
    explanation: "`arr[1]` is 2, `arr[3]` is 4. Product is 2 * 4 = 8."
  },
  {
    id: 64,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Which statement is used to initialize an array during declaration?",
    options: [
      "int num[5] = {1,2,3,4,5};",
      "int num = [1,2,3,4,5];",
      "array num=5;",
      "int num(5);"
    ],
    answer: 0,
    explanation: "Correct C++ initialization syntax uses curly brace initializer list `{1,2,3,4,5}`."
  },
  {
    id: 65,
    sectionId: 5,
    sectionName: "Arrays (1D & 2D)",
    question: "Consider the code snippet:\n```cpp\nint arr[3] = {10, 20, 30};\nfor(int i = 2; i >= 0; i--) {\n    cout << arr[i];\n}\n```\nWhat is the output?",
    code: "int arr[3] = {10, 20, 30};\nfor(int i = 2; i >= 0; i--) {\n    cout << arr[i];\n}",
    options: ["102030", "302010", "123", "Compilation Error"],
    answer: 1,
    explanation: "Traverses indices 2, 1, 0 backwards, printing `arr[2]` (30), `arr[1]` (20), `arr[0]` (10) -> '302010'."
  },

  // SECTION 6: SEARCHING ALGORITHMS
  {
    id: 66,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "What is the purpose of searching algorithms in programming?",
    options: [
      "To find the location of a specific element in a collection of data.",
      "To sort elements.",
      "To delete elements.",
      "To create arrays."
    ],
    answer: 0,
    explanation: "Searching algorithms locate the position or verify the existence of a target value within a data set."
  },
  {
    id: 67,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "Which searching technique checks each element one by one until the required element is found?",
    options: ["Linear Search", "Binary Search", "Selection Sort", "Bubble Sort"],
    answer: 0,
    explanation: "Linear Search (sequential search) sequentially checks every element in an array from start to end."
  },
  {
    id: 68,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "Which condition is required for applying Binary Search?",
    options: [
      "The array must be sorted.",
      "Must contain only integers.",
      "Must have even size.",
      "Must be two-dimensional."
    ],
    answer: 0,
    explanation: "Binary Search relies on sorted order to determine whether the target lies in the lower or upper half of the array."
  },
  {
    id: 69,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "Binary Search works by repeatedly dividing the search space into:",
    options: ["Two halves.", "Three parts.", "Equal values.", "Random sections."],
    answer: 0,
    explanation: "Binary Search halves the remaining search interval at each step."
  },
  {
    id: 70,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "In Binary Search, if the target value is smaller than the middle element, the search continues in:",
    options: ["The left half of the array.", "The right half.", "Complete array.", "Random portion."],
    answer: 0,
    explanation: "Since the array is sorted, elements smaller than the middle reside in the left half."
  },
  {
    id: 71,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "What is the main advantage of Binary Search over Linear Search?",
    options: [
      "Reduces the number of comparisons by repeatedly dividing the search area.",
      "Searches unsorted arrays.",
      "Requires no condition.",
      "Stores elements automatically."
    ],
    answer: 0,
    explanation: "Binary Search achieves O(log n) time complexity compared to Linear Search's O(n)."
  },
  {
    id: 72,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "Which searching technique can be applied on both sorted and unsorted arrays?",
    options: ["Linear Search", "Binary Search", "Both require sorted", "None"],
    answer: 0,
    explanation: "Linear Search does not require array elements to be ordered."
  },
  {
    id: 73,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "A programmer needs to search a value in an unsorted list of student IDs. Which technique is suitable?",
    options: ["Linear Search", "Binary Search", "Selection Sort", "Bubble Sort"],
    answer: 0,
    explanation: "Because the list is unsorted, Linear Search is the only direct option without sorting first."
  },
  {
    id: 74,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "Usman Tariq needs to search a value in a sorted array containing one million records. Which algorithm provides better efficiency?",
    options: ["Binary Search", "Linear Search", "Sequential traversal", "Nested loops"],
    answer: 0,
    explanation: "For 1,000,000 elements, Binary Search takes ~20 comparisons vs Linear Search which may take up to 1,000,000."
  },
  {
    id: 75,
    sectionId: 6,
    sectionName: "Searching Algorithms",
    question: "Aqib Ali is searching a product code among 10 items stored in an array. Since the data is small and unsorted, which approach is practical?",
    options: ["Linear Search", "Binary Search", "Sorting algorithm only", "Pointer arithmetic"],
    answer: 0,
    explanation: "For small datasets (10 items), Linear Search is simple, fast, and does not require pre-sorting overhead."
  },

  // SECTION 7: POINTERS & MEMORY
  {
    id: 76,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "What is a pointer in C++?",
    options: [
      "A variable that stores the memory address of another variable.",
      "Stores only integer values.",
      "Special type of loop.",
      "Function returning values."
    ],
    answer: 0,
    explanation: "A pointer is a variable whose value is the physical RAM address of another variable."
  },
  {
    id: 77,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Which operator is used to get the address of a variable?",
    options: ["&", "*", "#", "%"],
    answer: 0,
    explanation: "The address-of operator `&` returns the memory address where a variable is stored."
  },
  {
    id: 78,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Which operator is used to access the value stored at a pointer's address?",
    options: ["*", "&", "@", "-"],
    answer: 0,
    explanation: "The dereference (indirection) operator `*` accesses the value residing at the address held by the pointer."
  },
  {
    id: 79,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "What is a double pointer?",
    options: [
      "A pointer that stores the address of another pointer.",
      "Stores two values.",
      "Pointer to an array.",
      "Stores decimal numbers."
    ],
    answer: 0,
    explanation: "A double pointer (`int **pptr`) holds the memory address of a single pointer variable."
  },
  {
    id: 80,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "What is the relationship between an array name and a pointer in C++?",
    options: [
      "The array name represents the address of its first element.",
      "Stores all values directly.",
      "Loop variable.",
      "Function."
    ],
    answer: 0,
    explanation: "An array name decays into a constant pointer pointing to element 0 (`&arr[0]`)."
  },
  {
    id: 81,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "If ptr points to the first element of an integer array, what does ptr + 1 represent?",
    options: [
      "Address of the second element of the array",
      "Value of the second element",
      "Address of first element",
      "Size of array"
    ],
    answer: 0,
    explanation: "Pointer arithmetic automatically scales addition by the byte size of the underlying data type, pointing to index 1."
  },
  {
    id: 82,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "What happens if a pointer is declared but not initialized before dereferencing?",
    options: [
      "Accesses invalid/garbage memory address.",
      "Automatically points to zero.",
      "Stores value of first variable.",
      "Cannot be declared."
    ],
    answer: 0,
    explanation: "Uninitialized pointers contain wild garbage addresses; dereferencing them causes undefined behavior or segmentation fault crashes."
  },
  {
    id: 83,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Modifying a value through a pointer should also change the original variable. Which concept makes this possible?",
    options: [
      "Dereferencing a pointer",
      "Using arrays",
      "Using loops",
      "Switch statements"
    ],
    answer: 0,
    explanation: "Dereferencing (`*ptr = value`) accesses and writes directly into the memory location of the target variable."
  },
  {
    id: 84,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "A pointer should store the address of a double variable. Which pointer type should be declared?",
    options: ["double *", "int *", "char *", "float *"],
    answer: 0,
    explanation: "Pointer types must match the data type of the variable whose address they hold."
  },
  {
    id: 85,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Consider the code snippet:\n```cpp\nint num = 15;\nint *ptr = &num;\ncout << &num << \" \" << ptr;\n```\nWhat is the output?",
    code: "int num = 15;\nint *ptr = &num;\ncout << &num << \" \" << ptr;",
    options: [
      "Two identical memory addresses",
      "15 15",
      "Compilation Error",
      "Garbage value"
    ],
    answer: 0,
    explanation: "`&num` and `ptr` both produce the exact same hexadecimal memory address of variable `num`."
  },
  {
    id: 86,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Consider the code snippet:\n```cpp\nint x = 12;\nint *p = &x;\nx = 20;\ncout << *p;\n```\nWhat is the output?",
    code: "int x = 12;\nint *p = &x;\nx = 20;\ncout << *p;",
    options: ["12", "20", "Address of x", "Error"],
    answer: 1,
    explanation: "`p` holds the memory address of `x`. When `x` updates to 20, dereferencing `*p` reads the updated value 20."
  },
  {
    id: 87,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Consider the code snippet:\n```cpp\nint arr[5] = {1,2,3,4,5};\ncout << *(arr + 4);\n```\nWhat is the output?",
    code: "int arr[5] = {1,2,3,4,5};\ncout << *(arr + 4);",
    options: ["4", "5", "1", "Address of last element"],
    answer: 1,
    explanation: "`*(arr + 4)` is equivalent to `arr[4]`, which evaluates to 5."
  },
  {
    id: 88,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Consider the code snippet:\n```cpp\nint x = 10;\nint *ptr = &x;\nint **pptr = &ptr;\ncout << **pptr;\n```\nWhat is the output?",
    code: "int x = 10;\nint *ptr = &x;\nint **pptr = &ptr;\ncout << **pptr;",
    options: ["Address of x", "Address of ptr", "10", "Error"],
    answer: 2,
    explanation: "`*pptr` yields `ptr`, and `**pptr` dereferences `ptr` to yield `x` (10)."
  },
  {
    id: 89,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Consider the code snippet:\n```cpp\nint arr[3] = {2,4,6};\nint *ptr = arr;\nptr++;\ncout << *ptr;\n```\nWhat is the output?",
    code: "int arr[3] = {2,4,6};\nint *ptr = arr;\nptr++;\ncout << *ptr;",
    options: ["2", "4", "6", "Compilation Error"],
    answer: 1,
    explanation: "`ptr` initially points to `arr[0]` (2). `ptr++` moves to `arr[1]` (4). Dereferencing prints 4."
  },
  {
    id: 90,
    sectionId: 7,
    sectionName: "Pointers & Memory",
    question: "Identify the problem in this snippet:\n```cpp\nint *ptr;\n*ptr = 50;\n```",
    code: "int *ptr;\n*ptr = 50;",
    options: [
      "ptr is not initialized before dereferencing.",
      "Assignment operator incorrect.",
      "Pointer cannot store integers.",
      "Missing semicolon."
    ],
    answer: 0,
    explanation: "`ptr` holds a random invalid memory address. Writing 50 to `*ptr` without allocating memory causes severe crashes."
  },

  // SECTION 8: FUNCTIONS & REUSABILITY
  {
    id: 91,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "What is a function in C++?",
    options: [
      "A named block of code that performs a specific task.",
      "A data type.",
      "A special loop.",
      "Collection of variables."
    ],
    answer: 0,
    explanation: "A function encapsulates reusable logic into a named subprogram block."
  },
  {
    id: 92,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "What is a function prototype?",
    options: [
      "A declaration that tells the compiler about a function before it is called.",
      "Complete implementation.",
      "Function call.",
      "Return statement."
    ],
    answer: 0,
    explanation: "A prototype informs the compiler of a function's name, parameters, and return type prior to its call statement."
  },
  {
    id: 93,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Which passing mechanism allows a function to modify the original variable?",
    options: ["Pass by Reference", "Pass by Value", "Function Prototype", "Function Declaration"],
    answer: 0,
    explanation: "Pass by reference (`type &param`) passes the memory address alias of the caller variable, allowing direct modification."
  },
  {
    id: 94,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Which keyword is used to return a value from a function?",
    options: ["return", "break", "continue", "exit"],
    answer: 0,
    explanation: "The `return` statement sends a result back to the calling site and terminates function execution."
  },
  {
    id: 95,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Several calculations are performed repeatedly throughout the program. What is the main benefit of placing these inside functions?",
    options: ["Code reusability", "Larger executable size", "More variables", "More loops"],
    answer: 0,
    explanation: "Modularizing logic into functions avoids duplicate code, improving maintenance and readability."
  },
  {
    id: 96,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Identify the error in this snippet:\n```cpp\nint main() { show(); return 0; }\nvoid show() { cout << \"Hello\"; }\n```",
    code: "int main() {\n    show();\n    return 0;\n}\nvoid show() {\n    cout << \"Hello\";\n}",
    options: [
      "Function prototype is missing before the function call.",
      "Function cannot print text.",
      "main() cannot call functions.",
      "void functions cannot exist."
    ],
    answer: 0,
    explanation: "In C++, functions must be declared before `main()` (via prototype or definition) or the compiler reports 'show was not declared in this scope'."
  },
  {
    id: 97,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Consider the code snippet:\n```cpp\nvoid print() { cout << \"Programming\"; }\nint main() { print(); return 0; }\n```\nWhat is the output?",
    code: "void print() { cout << \"Programming\"; }\nint main() {\n    print();\n    return 0;\n}",
    options: ["Programming", "print", "Error", "No output"],
    answer: 0,
    explanation: "`main()` calls `print()`, which streams 'Programming' to `cout`."
  },
  {
    id: 98,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Consider the code snippet:\n```cpp\nvoid change(int &x) { x = 100; }\nint main() {\n    int num = 25;\n    change(num);\n    cout << num;\n    return 0;\n}\n```\nWhat is the output?",
    code: "void change(int &x) { x = 100; }\nint main() {\n    int num = 25;\n    change(num);\n    cout << num;\n    return 0;\n}",
    options: ["25", "100", "0", "Compilation Error"],
    answer: 1,
    explanation: "`change(num)` passes `num` by reference (`int &x`). Modifying `x = 100` changes `num` to 100."
  },
  {
    id: 99,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Consider the code snippet:\n```cpp\nvoid increment(int x) { x++; }\nint main() {\n    int a = 5;\n    increment(a);\n    cout << a;\n    return 0;\n}\n```\nWhat is the output?",
    code: "void increment(int x) { x++; }\nint main() {\n    int a = 5;\n    increment(a);\n    cout << a;\n    return 0;\n}",
    options: ["5", "6", "4", "Compilation Error"],
    answer: 0,
    explanation: "`increment` accepts parameters by value, modifying only a local copy of `x`. Variable `a` in `main` remains 5."
  },
  {
    id: 100,
    sectionId: 8,
    sectionName: "Functions & Reusability",
    question: "Consider the code snippet:\n```cpp\nint square(int n) { return n * n; }\nint main() {\n    cout << square(5);\n    return 0;\n}\n```\nWhat is the output?",
    code: "int square(int n) { return n * n; }\nint main() {\n    cout << square(5);\n    return 0;\n}",
    options: ["5", "10", "25", "Compilation Error"],
    answer: 2,
    explanation: "`square(5)` calculates `5 * 5 = 25` and returns 25 to `cout`."
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = mcqsData;
}
