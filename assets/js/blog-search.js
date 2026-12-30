/*
 * DPB&A Lunr search controller.
 * External script: compatible with the site's strict Content Security Policy.
 */
(function () {
    'use strict';

    function normalisePath(url) {
        try {
            return decodeURIComponent(
                new URL(url, window.location.origin).pathname
            );
        } catch (error) {
            return url;
        }
    }

    function initialiseSearch() {
        var form = document.getElementById('lunrsearchform');
        var input = document.getElementById('lunrsearch');
        var clearButton = document.getElementById('lunrsearchclear');
        var resultsContainer = document.getElementById('lunrsearchresults');
        var resultsList = resultsContainer
            ? resultsContainer.querySelector('ul')
            : null;
        var status = document.getElementById('blog-search-status');
        var postItems = document.querySelectorAll('.blog-post-item');

        if (!form || !input || !resultsList) {
            return;
        }

        function search(term) {
            var query = (term || '').trim();
            resultsList.replaceChildren();

            if (!query) {
                postItems.forEach(function (item) {
                    item.hidden = false;
                });

                if (status) {
                    status.hidden = true;
                    status.textContent = '';
                }

                return;
            }

            if (!window.idx || !window.documents) {
                if (status) {
                    status.hidden = false;
                    status.textContent = 'Search is temporarily unavailable.';
                }
                return;
            }

            var results = window.idx.search(query);
            var matchingDocuments = [];
            var matchingPaths = new Set();

            results.forEach(function (result) {
                var doc = window.documents.find(function (item) {
                    return String(item.id) === String(result.ref);
                });

                if (!doc) {
                    return;
                }

                var path = normalisePath(doc.url);

                // On the blog page, restrict results to its displayed posts.
                var matchingPost = Array.from(postItems).some(function (item) {
                    return normalisePath(item.getAttribute('data-post-url')) === path;
                });

                if ((postItems.length === 0 || matchingPost) &&
                    !matchingPaths.has(path)) {
                    matchingPaths.add(path);
                    matchingDocuments.push(doc);
                }
            });

            postItems.forEach(function (item) {
                var path = normalisePath(item.getAttribute('data-post-url'));
                item.hidden = !matchingPaths.has(path);
            });

            if (status) {
                status.hidden = false;
                status.textContent = matchingDocuments.length
                    ? matchingDocuments.length + ' blog post' +
                      (matchingDocuments.length === 1 ? '' : 's') +
                      ' found for "' + query + '".'
                    : 'No blog posts found for "' + query + '".';
            }

            matchingDocuments.forEach(function (doc) {
                var item = document.createElement('li');
                item.className = 'lunrsearchresult';

                var link = document.createElement('a');
                link.href = doc.url;

                var title = document.createElement('span');
                title.className = 'title';
                title.textContent = doc.title;

                var body = document.createElement('span');
                body.className = 'body';
                body.textContent = (doc.body || '').substring(0, 160) + '...';

                var url = document.createElement('span');
                url.className = 'url';
                url.textContent = doc.url;

                link.appendChild(title);
                link.appendChild(document.createElement('br'));
                link.appendChild(body);
                link.appendChild(document.createElement('br'));
                link.appendChild(url);
                item.appendChild(link);
                resultsList.appendChild(item);
            });

            if (!matchingDocuments.length) {
                var noResults = document.createElement('li');
                noResults.className = 'lunrsearchresult';
                noResults.textContent = 'No results found.';
                resultsList.appendChild(noResults);
            }
        }

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            search(input.value);
        });

        if (clearButton) {
            clearButton.addEventListener('click', function () {
                input.value = '';
                search('');
                input.focus();
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialiseSearch);
    } else {
        initialiseSearch();
    }
}());
