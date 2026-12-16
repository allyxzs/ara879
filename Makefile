.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara879 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara879 demo

grafico:
	./bin/ara879 grafico assets/grafico.svg

serve:
	./bin/ara879 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara879 grafico /tmp/ara879-grafico-check.svg
	diff assets/grafico.svg /tmp/ara879-grafico-check.svg
	./bin/ara879 demo > /dev/null
	./bin/ara879 prototipo exemplo/jogo-demo.json > /dev/null

clean:
	rm -rf node_modules dist
