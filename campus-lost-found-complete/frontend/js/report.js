
document.addEventListener("DOMContentLoaded", () => {
  if (!requireLogin()) return;

  const form = document.getElementById("reportForm");
  const image = document.getElementById("itemImage");
  const preview = document.getElementById("imagePreview");
  const msg = document.getElementById("reportMessage");

  let allowSubmit = false;

  image?.addEventListener("change", () => {
    const f = image.files[0];

    if (!f) {
      preview.hidden = true;
      return;
    }

    if (!f.type.startsWith("image/")) {
      showMessage(msg, "Please choose an image file.", true);
      image.value = "";
      return;
    }

    preview.src = URL.createObjectURL(f);
    preview.hidden = false;
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (allowSubmit) {
      allowSubmit = false;
      await submitReport();
      return;
    }

    const item = {
      type: document.getElementById("reportType").value,
      name: document.getElementById("itemName").value.trim(),
      category: document.getElementById("itemCategory").value,
      location: document.getElementById("itemLocation").value.trim()
    };

    try {
      showMessage(msg, "Checking for duplicate reports...");

      const result = await api("/duplicates", {
        method: "POST",
        body: JSON.stringify(item)
      });

      if (result.hasDuplicates) {
        const names = result.duplicates
          .map(d => d.name + " - " + d.location)
          .join("\n");

        const confirmSubmit = confirm(
          "POSSIBLE DUPLICATE ITEM!\n\n" +
          "Similar item report already exists:\n\n" +
          names +
          "\n\nDo you still want to submit your report?"
        );

        if (!confirmSubmit) {
          showMessage(msg, "Report cancelled. Please check existing items.", true);
          return;
        }
      }

      allowSubmit = true;
      await submitReport();

    } catch (err) {
      showMessage(msg, err.message, true);
    }
  });

  async function submitReport() {
    const data = new FormData();

    [
      ["type", "reportType"],
      ["name", "itemName"],
      ["category", "itemCategory"],
      ["description", "itemDescription"],
      ["location", "itemLocation"],
      ["date", "itemDate"]
    ].forEach(([key, id]) => {
      data.append(key, document.getElementById(id).value);
    });

    if (image.files[0]) {
      data.append("image", image.files[0]);
    }

    try {
      await api("/items", {
        method: "POST",
        body: data
      });

      showMessage(msg, "Your report has been submitted successfully!");
      form.reset();
      preview.hidden = true;

    } catch (err) {
      showMessage(msg, err.message, true);
    }
  }
});
