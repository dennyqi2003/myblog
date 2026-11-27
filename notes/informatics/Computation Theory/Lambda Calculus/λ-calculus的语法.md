[^Date]: 2026.11.25
[^Title]: λ-calculus的语法
[^Tag]: Informatics, Computation Theory, Computability Theory, Lambda Calculus
[^Order]: 1

图灵(Turing)和丘奇(Church)都为“计算(computation)”建立了模型，图灵的模型是图灵机，丘奇的模型是$\lambda$-calculus。可以证明这两个模型在计算能力（可计算的问题的集合）上是等价的。

这两种模型对应着围绕“计算”这一数学概念建立的两种范式：

图灵机把“计算”看作一台机器在状态和存储之间的逐步变化。在这一范式之上发展出了Pascal、C等指令式(imperative)编程语言。这类程序按顺序执行语句，通过变量赋值修改内存状态，由此完成计算。

$\lambda$-calculus则把计算看作对表达式的变换。通过基本的归约(reduction)规则化简表达式，直到得到计算结果。在这一范式之上发展出了Lisp、Scheme、Haskell等函数式(functional)编程语言。这类程序以函数的定义、组合与应用为核心，尽量避免可变状态，计算表现为“表达式的求值”。

## $\lambda$-terms

在$\lambda$-calculus里，我们把符号$v$与若干个撇称为一个变量(variable)符号，全体变量符号的集合为$V=\{v,v',v'',\cdots\}$（可数个）。满足以下构造规则的符号串称为一个$\lambda$-term：

- 单个变量$x\in V$是一个$\lambda$-term；
- 如果$M,N$都是$\lambda$-term，那么$(MN)$是一个$\lambda$-term；
- 如果$x\in V$，并且$M$是一个$\lambda$-term，那么$(\lambda xM)$是一个$\lambda$-term；

所有$\lambda$-term组成的集合记为$\Lambda$。例如，$((\lambda v(v'v))v'')\in \Lambda$。实际书写时，我们也会用$x,y,z,\cdots$来表示变量，并允许省略多余的括号。例如，$(\lambda x(yx))z\in \Lambda$。

## Free Variables

下面归纳地定义一个$\lambda$-term中的自由变量(free variables)集合。$\lambda$-term $M$中的自由变量集合记为$\text{FV}(M)$：

- 对于单个变量$x\in V$，$\text{FV}(x) = {x}$；
- 对于两个$\lambda$-term $M,N$，$\text{FV}(MN) = \text{FV}(M)\cup \text{FV}(N)$；
- 对于变量$x$与$\lambda$-term $M$，$\text{FV}(\lambda xM) = \text{FV}(M)\setminus \{x\}$

在一个$\lambda$-term中，如果$x$不是自由变量，就称$x$是一个受限变量(bounded variable)。如果$M$中没有自由变量（比如$M=\lambda x x$），就称$M$是一个closed $\lambda$-term。全体closed $\lambda$-term集合记为$\Lambda^0$。

## Substitutions

假设$M,N$是$\lambda$-term，$x$是一个变量，定义一个作用于$\lambda$-term $M$的操作“替换(substitutions)” $[x:=N]$。操作的结果仍然是一个$\lambda$-term。用符号$\equiv$连接操作前后的$\lambda$-term，以此强调该操作是纯粹语法层面的。定义如下：

- 对于变量$y\in V$，若$y\neq x$，则$y[x:=N]\equiv y$；若$y=x$，则$x[x:=N]\equiv N$；
- 对于$\lambda$-term $M_1,M_2$，$(M_1M_2)[x:=N]\equiv(M_1[x:=N])(M_2[x:=N])$；
- 对于变量$y$，若$y\neq x$且$y\not\in \text{FV}(N)$，$(\lambda yM)[x:=N]\equiv\lambda y(M[x:=N])$；

Substitution操作可以理解为“把$M$中所有自由出现的$x$换作$N$”。例如，$(\lambda y(xy))[x:=z]\equiv \lambda y(zy)$。而逻辑里“named variables”的substitution问题总是会引发一些繁琐的细节：在Substitution定义的第三条中，我们强行规定定义只在“$y\neq x$且$y\not\in \text{FV}(N)$”这一前提成立的情况下下有效。前提不成立的情况到目前为止是未定义的。而对这类情况，结合我们将来要赋予$\lambda$-calculus的语义，我们有如下期待：

- $\lambda x x [x:=z]$既可以是$\lambda xx$也可以是$\lambda zz$，这两个$\lambda$-term应当是“等价的”；

- $(\lambda y(xy))[x:=y]$不能是$\lambda y(yy)$，而是应该先把$\lambda y(xy)$换成等价的$\lambda z(xz)$，然后由定义变换得到$(\lambda z(xz))[x:=y]\equiv \lambda z(yz)$。

为此，我们要定义$\alpha$-equivalence来处理这种“等价”。

## $\alpha$-equivalence

我们已经定义了一个$\lambda$-term集合$\Lambda$。下面定义一个$\Lambda$集合上的等价关系（等价关系是满足自反、对称、传递的二元关系），称为$\alpha$-equivalence，用记号“$\overset{\alpha}{\equiv}$”表示：

对于变量$x,y$和$\lambda$-term $M$，
$$
\lambda xM  \overset{\alpha}{\equiv} \lambda u(M[x:=u])\tag{$\alpha$}
$$
其中，$u$是一个全新的变量(fresh variable)。在这里，“全新”意味着$u$不是$x$，且不出现（以自由或受限的形式）在$M$中。这可以简单地形式化定义为“$u$的自然数下标等于$\max(M$中最大的变量的下标，$x$的下标$)+1$”。

$\alpha$-equivalence直观上可以理解为，紧跟在$\lambda$后面的受限变量$x$仅仅起到一个“临时变量”的作用。换言之，我们并不关心这个变量的具体名字，它总是可以被换作一个全新的名字。

在$\Lambda$上定义了“$\overset{\alpha}{\equiv}$”这个等价关系以后，我们得到了由这个等价关系生成的一个等价类集合。从此以后，我们总是以等价类的视角看待一个$\lambda$-term。为了符号上的便利性，我们以后都把原始的$\Lambda$集合记为$\Lambda^-$，而用$\Lambda$表示这个等价类集合。

## $\beta$-conversion

下面在$\Lambda$（$\Lambda^-$上的一个等价类集合）上定义一个等价关系“$=_\beta$”，称为$\beta$-conversion。

对于$M,N\in \Lambda$，$x\in V$，规定
$$
(\lambda
x M)N=_\beta M[x:=N]\tag{$\beta$}
$$
这称为$\beta$-axiom。直观上，$\beta$-axiom使得$\lambda xM$这样的项可以被看作“函数”。$x$是自变量，$M$是函数表达式。当一个函数“作用(apply)”在一个$\lambda$-term上时，就是把这个term“代入”函数表达式。

进一步规定“相容性规则(compatibility rules)”：（$M,M',Z\in \Lambda;x\in V$）

- $M=_\beta M'\implies MZ=_\beta M'Z$；
- $M=_\beta M'\implies ZM=_\beta ZM'$；
- $M=_\beta M'\implies \lambda xM=_\beta \lambda xM'$；

直观上，compatibility rules是为了允许$\beta$-axiom是一种“局部”的定义。一个$\lambda$-term可以很复杂，有了compatibility rules以后，对任何一个局部的“子$\lambda$-term”都可以依据$\beta$-axiom做变换。

最后，$\beta$-conversion定义为由$\beta$-axiom与compatibility rules生成的等价闭包（自反对称传递闭包）。换言之，“$=_\beta$”是$\Lambda$上满足$\beta$-axiom和compatibility rules的最小的等价关系。

## Currying

根据$\beta$-conversion的定义，$\lambda x M$可以看作“一元函数”。如果要表示“二元函数”，可以用形如$\lambda x(\lambda y M)$的term。这是因为数学上，“一个二元函数apply在两个term上”可以看作“该二元函数首先apply在第一个term上得到一个一元函数，这个一元函数再apply在第二个term上得到了函数值”。H.B. Curry广泛使用这种把多元函数拆分成多个一元函数的想法，所以我们称之为函数的“柯里化(Currying)”：

例如：记$F\equiv\lambda x(\lambda y M)$。$F$ apply在$N_1,N_2$上时应当写作$(FN_1)N_2$。根据$\beta$-conversion，有$(FN_1)N_2\equiv((\lambda x(\lambda y M))N_1)N_2=_\beta(\lambda y (M[x:=N_1]))(N_2)=_\beta(M[x:=N_1])[y:=N_2]$。

如果$F$是$n$元函数，它apply在$N_1,\cdots,N_n$时应当写作$( \cdots((FN_1)N_2)\cdots N_n)$。方便起见，我们规定$\lambda$-term的apply是左结合的，这样我们就可以在表示多元函数时省略括号，写为$FN_1N_2\cdots N_n$。

而对于带有$\lambda$的形式，二元函数我们写$\lambda x_1(\lambda x_2 M)$，$n$元函数我们写$\lambda x_1(\lambda x_2(\lambda x_3(\cdots (\lambda x_nM))))$。所以，多个$\lambda x_i$之间是右结合的。方便起见，发明下面的符号来简化书写：只写一个$\lambda$，然后把变量并排依次写出，然后写一个点，然后写函数体，这样$n$元函数简写为$\lambda x_1x_2\cdots x_n.M$。

于是，用归纳法易证$(\lambda x_1\cdots x_n.M)N_1\cdots N_n=(( \cdots(M[x_1:=N_1])\cdots)[x_n:=N_n])$。

当然，“函数”一词是集合论或日常语言中的定义。在$\lambda$-calculus中，形如$\lambda x_1\cdots x_n.M$的term称为combinator(组合子)。例如，有下面几个常用的combinator：

- 记$\textsf{I}\equiv \lambda x.x$，这就是“恒等映射”。例如，$\textsf{I}M=M$；
- 记$\textsf{K}\equiv \lambda xy.x$，它用来取两个term中的前一个。例如，$\textsf{K}MN=M$；
- 记$\textsf{K}_\ast\equiv \lambda xy.y$，用来取两个term中的后一个。例如，$\textsf{K}_\ast MN=N$







