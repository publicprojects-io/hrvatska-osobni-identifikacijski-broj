# An alternative to the Makefile:
#   cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
cmake_minimum_required(VERSION 3.16)
project(hrvatska_osobni_identifikacijski_broj LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

add_library(hrvatska_osobni_identifikacijski_broj STATIC src/hrvatska_osobni_identifikacijski_broj.c)
target_include_directories(hrvatska_osobni_identifikacijski_broj PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
if(NOT MSVC)
  target_compile_options(hrvatska_osobni_identifikacijski_broj PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
endif()

include(CTest)
if(BUILD_TESTING)
  add_executable(test_hrvatska_osobni_identifikacijski_broj tests/test_hrvatska_osobni_identifikacijski_broj.c)
  target_link_libraries(test_hrvatska_osobni_identifikacijski_broj PRIVATE hrvatska_osobni_identifikacijski_broj)
  if(NOT MSVC)
    target_compile_options(test_hrvatska_osobni_identifikacijski_broj PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion)
  endif()
  add_test(NAME test_hrvatska_osobni_identifikacijski_broj COMMAND test_hrvatska_osobni_identifikacijski_broj)
endif()
