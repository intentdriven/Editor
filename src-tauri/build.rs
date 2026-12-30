use std::path::PathBuf;

const PRODUCT_NAME: &str = "Towncat";

fn site_shell() -> String {
    include_str!("../site/index.html").replacen(
        "<title>Editor</title>",
        &format!("<title>{PRODUCT_NAME}</title>"),
        1,
    )
}

fn main() {
    // Generate the shared shell once, before the publisher embeds it.
    println!("cargo:rerun-if-changed=../site/index.html");
    println!("cargo:rustc-env=PRODUCT_NAME={PRODUCT_NAME}");
    let out = PathBuf::from(std::env::var_os("OUT_DIR").expect("Cargo build directory"));
    std::fs::write(out.join("site-shell.html"), site_shell()).expect("generate site shell");
    tauri_build::build()
}
