/**
 * JavaScript Utama untuk Aplikasi Laundry
 */

document.addEventListener('DOMContentLoaded', function () {
  // 1. Sidebar Toggle untuk tampilan mobile / tablet
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', function () {
      sidebar.classList.toggle('show');
      if (backdrop) {
        backdrop.classList.toggle('show');
      }
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      sidebar.classList.remove('show');
      backdrop.classList.remove('show');
    });
  }

  // 2. Auto Dismiss Flash Alerts setelah 5 detik
  const alerts = document.querySelectorAll('.alert-dismissible');
  alerts.forEach(function (alert) {
    setTimeout(function () {
      try {
        const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
        if (bsAlert) bsAlert.close();
      } catch (e) {}
    }, 5000);
  });
});

/**
 * Helper untuk Modal Konfirmasi Hapus Data
 * @param {string} actionUrl - URL target penghapusan form POST
 * @param {string} itemName - Nama atau deskripsi item yang ingin dihapus
 */
function confirmDelete(actionUrl, itemName) {
  const form = document.getElementById('deleteConfirmForm');
  const textElem = document.getElementById('deleteConfirmText');

  if (form && textElem) {
    form.action = actionUrl;
    textElem.textContent = itemName || 'data ini';

    const modalElem = document.getElementById('deleteModal');
    if (modalElem) {
      const modal = new bootstrap.Modal(modalElem);
      modal.show();
    }
  }
}

