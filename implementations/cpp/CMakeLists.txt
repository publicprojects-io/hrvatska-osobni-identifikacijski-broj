cmake_minimum_required(VERSION 3.16)

project(hrvatska_osobni_identifikacijski_broj
  VERSION 0.1.1
  DESCRIPTION "Validate the Personal Identification Number (OIB) of Croatia"
  HOMEPAGE_URL "https://github.com/publicprojects-io/hrvatska-osobni-identifikacijski-broj/tree/main/implementations/cpp"
  LANGUAGES CXX)

include(GNUInstallDirs)

# The header-only library: link publicprojects::hrvatska_osobni_identifikacijski_broj to get the include path and C++17.
add_library(hrvatska_osobni_identifikacijski_broj INTERFACE)
add_library(publicprojects::hrvatska_osobni_identifikacijski_broj ALIAS hrvatska_osobni_identifikacijski_broj)
target_include_directories(hrvatska_osobni_identifikacijski_broj INTERFACE
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>)
target_compile_features(hrvatska_osobni_identifikacijski_broj INTERFACE cxx_std_17)

# cmake --install puts the header and a package configuration in place, so that
# find_package(hrvatska_osobni_identifikacijski_broj CONFIG REQUIRED) provides publicprojects::hrvatska_osobni_identifikacijski_broj.
install(TARGETS hrvatska_osobni_identifikacijski_broj EXPORT hrvatska_osobni_identifikacijski_broj-targets)
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
install(EXPORT hrvatska_osobni_identifikacijski_broj-targets
  FILE hrvatska_osobni_identifikacijski_brojConfig.cmake
  NAMESPACE publicprojects::
  DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/hrvatska_osobni_identifikacijski_broj)

# The tests build only when this is the top-level project, not when it is fetched by another.
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  option(BUILD_TESTING "Build the tests" ON)
  if(BUILD_TESTING)
    enable_testing()
    add_executable(test_hrvatska_osobni_identifikacijski_broj tests/test_hrvatska_osobni_identifikacijski_broj.cpp tests/second_unit.cpp)
    target_link_libraries(test_hrvatska_osobni_identifikacijski_broj PRIVATE publicprojects::hrvatska_osobni_identifikacijski_broj)
    set_target_properties(test_hrvatska_osobni_identifikacijski_broj PROPERTIES CXX_EXTENSIONS OFF)
    if(MSVC)
      target_compile_options(test_hrvatska_osobni_identifikacijski_broj PRIVATE /W4 /WX /utf-8)
    else()
      target_compile_options(test_hrvatska_osobni_identifikacijski_broj PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow)
    endif()
    add_test(NAME test_hrvatska_osobni_identifikacijski_broj COMMAND test_hrvatska_osobni_identifikacijski_broj)
  endif()
endif()
